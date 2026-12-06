// The bridge takes the first port the computer lets it open, and a second copy of it goes
// through the first instead of opening another port (the tab must find exactly one bridge).
import { afterEach, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const started: ChildProcess[] = [];
const servers: http.Server[] = [];
afterEach(() => {
  started.splice(0).forEach((c) => c.kill());
  servers.splice(0).forEach((s) => s.close());
});

const freePort = () =>
  new Promise<number>((resolve) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => resolve(port));
    });
  });

function bridge(ports: number[], secretFile: string) {
  const child = spawn(process.execPath, ["public/skifer-mcp.mjs"], {
    env: { ...process.env, SKIFER_MCP_PORT: ports.join(","), SKIFER_MCP_SECRET_FILE: secretFile },
    stdio: ["pipe", "pipe", "pipe"],
  });
  started.push(child);
  let err = "";
  let out = "";
  child.stderr!.on("data", (d) => (err += d));
  child.stdout!.on("data", (d) => (out += d));
  const until = async (test: () => boolean, ms: number) => {
    for (const end = Date.now() + ms; Date.now() < end; ) {
      if (test()) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return test();
  };
  return {
    listening: async (ms = 4000) => ((await until(() => /listening on 127\.0\.0\.1:\d+/.test(err), ms)) ? Number(/listening on 127\.0\.0\.1:(\d+)/.exec(err)![1]) : 0),
    call: async (name: string) => {
      const id = Math.floor(Math.random() * 1e9);
      child.stdin!.write(JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: {} } }) + "\n");
      await until(() => out.includes(`"id":${id}`), 15000);
      const line = out.split("\n").find((l) => l.includes(`"id":${id}`));
      return line ? (JSON.parse(line).result.content[0].text as string) : "";
    },
  };
}

describe("the bridge's ports", () => {
  it("moves on from a port another program holds, and a second copy joins the first", async () => {
    const secret = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "slate-ports-")), "secret");
    const [taken, open, spare] = [await freePort(), await freePort(), await freePort()];
    const other = http.createServer((_, res) => res.writeHead(404).end()); // some unrelated program
    servers.push(other);
    await new Promise<void>((r) => other.listen(taken, "127.0.0.1", r));

    const first = bridge([taken, open, spare], secret);
    expect(await first.listening()).toBe(open);

    const second = bridge([taken, open, spare], secret);
    expect(await second.listening(1500)).toBe(0); // it found the first copy and opened nothing
    // no Skifer tab here: the answer that says so comes from the first copy, through the second
    expect(await second.call("list_tasks")).toMatch(/Skifer is not connected yet/);
    expect(await second.listening(200)).toBe(0);
  }, 30000);

  it("says so when no port can be opened", async () => {
    const secret = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "slate-ports-")), "secret");
    const taken = await freePort();
    const other = http.createServer((_, res) => res.writeHead(404).end());
    servers.push(other);
    await new Promise<void>((r) => other.listen(taken, "127.0.0.1", r));
    const only = bridge([taken], secret);
    expect(await only.call("list_tasks")).toMatch(/none of the ports/);
  }, 30000);
});
