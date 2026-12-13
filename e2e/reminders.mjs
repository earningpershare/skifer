// Reminders for timed tasks: a task that arrived without anyone setting its time by hand (from
// sync, an import or an AI assistant) still leads to a notification, and the person is told,
// where the tasks are, when this device would stay silent.
// Usage: npm run build && npm start, then: node e2e/reminders.mjs [url]
import { chromium } from "playwright";
import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:5183/";
const origin = new URL(base).origin;
const browser = await chromium.launch({ channel: "msedge" });
const step = async (name, fn) => {
  await fn();
  console.log("ok   " + name);
};
const pad = (n) => String(n).padStart(2, "0");

/** Put a task due today, one minute ago, straight into the store: the way one arrives by sync. */
const arrive = (page, id, title) =>
  page.evaluate(
    ({ id, title }) =>
      new Promise((res, rej) => {
        const d = new Date(Date.now() - 60_000);
        const p = (n) => String(n).padStart(2, "0");
        const o = indexedDB.open("slate-workspace");
        o.onsuccess = () => {
          const tx = o.result.transaction("tasks", "readwrite");
          tx.objectStore("tasks").put({
            id,
            title,
            listId: null,
            done: false,
            priority: 0,
            sort: Date.now(),
            createdAt: Date.now(),
            due: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
            dueTime: `${p(d.getHours())}:${p(d.getMinutes())}`,
          });
          tx.oncomplete = () => (o.result.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    { id, title },
  );

const open = async (permissions) => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 }, permissions });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base);
  await page.waitForSelector(".sidebar");
  await page.evaluate(() => navigator.serviceWorker.ready);
  return Object.assign(page, { errors, ctx });
};

if (new Date().getHours() === 0 && new Date().getMinutes() === 0) await new Promise((r) => setTimeout(r, 61_000)); // "a minute ago" must be today

await step("a device that would stay silent says so above the tasks", async () => {
  const page = await open([]);
  await arrive(page, "e2e-reminder-1", "從別處來的任務");
  await page.goto(base + "#/tasks/today");
  const notice = page.locator(".reminder-notice");
  await notice.waitFor();
  // a browser driven by a test refuses notifications outright; a person's browser has not been asked yet
  const state = await page.evaluate(() => Notification.permission);
  if (state === "default") {
    assert.match(await notice.innerText(), /還沒開啟通知/);
    assert.equal(await notice.getByRole("button", { name: "開啟通知" }).count(), 1);
  } else {
    assert.equal(state, "denied");
    assert.match(await notice.innerText(), /封鎖了 Skifer 的通知/);
  }
  assert.deepEqual(page.errors, []);
  await page.ctx.close();
});

await step("once allowed, the task that came due is announced by the system, and the notice is gone", async () => {
  const page = await open(["notifications"]);
  await page.ctx.grantPermissions(["notifications"], { origin });
  await arrive(page, "e2e-reminder-2", "到點的任務");
  await page.goto(base + "#/tasks/today");
  await page.waitForSelector("text=到點的任務");
  // the ticker looks every 20 seconds
  await page.waitForFunction(async () => (await (await navigator.serviceWorker.ready).getNotifications()).some((n) => n.body.includes("到點的任務")), null, { timeout: 45_000 });
  assert.equal(await page.locator(".reminder-notice").count(), 0);
  assert.deepEqual(page.errors, []);
  await page.ctx.close();
});

await browser.close();
console.log("all good");
