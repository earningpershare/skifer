# Skifer

[繁體中文](README.md) | English  ·  Formerly called Slate; renamed Skifer (Norwegian for "slate") in December 2026. Your data, the address and existing AI pairings are unaffected.

An offline workspace for notes, databases and tasks that works on your computer and your phone.
No sign-up and no server: your data stays on your own devices. To sync two devices you enter a
link code and they send to each other directly, end-to-end encrypted.

**Use it now: <https://slate.16888u.com/>**

The interface is in Traditional and Simplified Chinese.

## Let your AI in (one sentence)

Paste this to an AI assistant installed on your computer (Claude Code, Claude Desktop, Codex,
Gemini CLI, Cursor and others that support MCP):

> Connect to my Skifer. The steps are at https://slate.16888u.com/connect.md. Read them, follow them, and give me the link when you are done.

It downloads the bridge, registers it and hands you a link. Open the link in the browser where
you use Skifer and press OK. A dot beside "AI 助理" in the sidebar turns green when it is
connected. Then just ask: "show me today's tasks in Skifer", "plan my week".

- [`connect.md`](public/connect.md) is written for the AI: the set-up steps, then the rules
  every assistant follows inside a workspace.
- To have assistants organise things your way, create a page in Skifer titled `AI 規則` (or
  `AI rules`) and write down your lists and routines. Every assistant that connects reads it
  first. It only decides how things are organised and cannot widen permissions: deleting
  always asks you inside Skifer.
- An assistant that lives only in a web page or on a phone cannot reach the bridge on your
  computer, so it cannot connect.

The bridge is one dependency-free Node.js file (Node 18 or newer). It stores nothing: it passes
each tool call to the Skifer tab open on the same computer, and only to a tab paired with it.

## Install as an app

Open the address above, then:

- **Desktop (Chrome, Edge) and Android**: press "安裝" (Install) at the bottom right.
- **iPhone and iPad**: open it in Safari and follow the download page, or use Share → Add to Home Screen.

Once installed it opens and saves without a connection, and updates itself the next time it is
opened online.

## Sync between devices

1. Open Skifer on both devices and go to 設定與備份 (Settings & backup) → 跨裝置同步 (Device sync).
2. Show the link code on one, type its 8 characters on the other.
3. The two merge. From then on they sync whenever both have Skifer open.

There is no cloud. Notes travel encrypted, directly between the devices (WebRTC), so there is no
storage limit and no account to steal. The price is that **both devices must be open at the same
time to sync**; apart, each keeps its own changes and they merge next time.

## What it does

- **Pages**: unlimited nesting, icons, covers, favourites, lock, duplicate, trash with undo,
  version history, templates, outline, backlinks.
- **Editor**: slash menu, page mentions, multi-column layout, drag to reorder, Markdown import and export.
- **Databases**: text, number, select, multi-select, date, checkbox, URL, relation, rollup and
  formula properties; table, board, list, calendar, gallery and timeline views; CSV import and export.
- **Tasks**: today, next 7 days, inbox, custom lists, calendar, Eisenhower matrix, priorities,
  repeats, subtasks, tags, reminders at a set time (while the app is open), a focus timer and habits.
- **Safety**: automatic backup to a folder you choose, full JSON export and restore.
- **AI assistant**: built in, with your own API key (Claude, OpenAI, Gemini, OpenRouter and other
  OpenAI-compatible services), a local model (Ollama, LM Studio), or any MCP client through the bridge.
- **Import**: Notion exports (Markdown & CSV) and TickTick backups.

## Run your own copy / develop

Needs Node 20.19 or newer.

```
npm install
npm run dev        develop
npm run build      build dist/ (static files for any HTTPS host)
npm start          preview the build at http://localhost:5183
npm test           unit tests
```

Pushing to `master` builds and publishes to GitHub Pages through `.github/workflows/pages.yml`.
After changing a tool or the bridge, run `npm run make-mcp`. For your own host, set `SKIFER_URL`
and `SKIFER_ORIGINS` for the bridge. The Chinese README has the full details.

## Licence

GPL-3.0 (see `LICENSE`). The multi-column block, `@blocknote/xl-multi-column`, is "GPL-3.0 or
commercial"; every other dependency is permissively licensed.
