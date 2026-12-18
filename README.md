<div align="center">
  <img src="assets/mark.svg" alt="CrewDesk" width="112" height="112" />
  <h1>CrewDesk</h1>
  <p><strong>A desktop workspace for a small team of AI agents</strong></p>
  <p>Set up a company, hire agents, give them work. Every agent gets its own sandboxed computer, and anything risky comes back to you for approval.</p>

  <p>
    <img src="https://img.shields.io/badge/Electron-36-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Electron 36" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
    <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/Node.js-22%2B-5FA04E?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js 22+" />
  </p>
</div>

---

## What it does

CrewDesk is a Windows desktop app. You create a company, pick the teammates you want, and work with them in chat, group channels, a task board, a small CRM and a shared brain. Each teammate is an agent with a computer of its own: a folder, a terminal, and a browser it can drive.

The idea is simple. An agent that can only talk is not much use. An agent that can open a browser, run a command and write a file is useful, but it needs a leash. CrewDesk gives you both: real tools inside an isolated workspace, and a reviewer that stops anything with an external effect until you say yes.

**What you get**

- **Separate companies.** Each company has its own agents, channels, tasks, CRM and vault, so a client project never mixes with your own work.
- **A computer per agent.** Every agent gets a workspace with a file explorer, a terminal and a browser (Playwright). You can watch it work and take over whenever you want.
- **An approval gate.** Sending a message, downloading a file, spending money or running a CLI command pauses on an Approve / Discard card. Nothing leaves the app without a click.
- **Shared memory.** Chat, documents, standup transcripts and meeting notes all land in one company brain, so agents pick up context instead of asking again.
- **Tasks, CRM and automations.** A kanban board agents can run, a contacts and deals pipeline, and simple event triggers.
- **Standups and meetings.** Schedule a daily standup, start a meeting, or let an agent listen in on a Zoom / Meet / Teams call in its browser. Optional local text to speech, in English and Arabic.
- **Bring your own model.** OpenAI, Anthropic, Google, xAI, DeepSeek, OpenRouter, Groq, a local Ollama model, any OpenAI-compatible endpoint, or a coding CLI already installed on your machine (Codex, Cursor, Antigravity, DeepSeek Harness) over the DeskLink / ACP protocols.
- **English and Arabic.** Full interface in both directions, including RTL layout.
- **A local vault.** API keys and sessions are encrypted with AES-256-GCM on your machine, with per-agent access and an audit log.

---

## Screenshots

<p align="center">
  <img src="screenshots/agent-chat.jpg" alt="CrewDesk: chatting with the Desk Lead agent" width="100%" />
</p>

> **Working with an agent.** Desk Lead runs in its own thread with a model picker, a browser button and the task board one click away. The left rail is the whole desk: the crew, the rooms, and every view below.

<br />

<p align="center">
  <img src="screenshots/tasks-board.jpg" alt="CrewDesk: the task board with work assigned to agents" width="100%" />
</p>

> **The board.** Each task carries a priority, a completion percentage and the agent it belongs to. "Run Bot" hands it over and streams the progress back into the card.

---

## Requirements

- **Windows 10 or 11 (64-bit)** for the desktop app. The dev workflow also runs on macOS and Linux.
- **Node.js 22 or newer.** The server uses the built-in `node:sqlite` module, so there is nothing to compile.
- **npm 10 or newer.**
- **Python 3.10+** only if you want the local voice engine (see [Voice engine](#voice-engine-optional)).

---

## Install and run

```bash
# 1. Install dependencies
npm install

# 2. Run it in development (backend + Vite + Electron, hot reload)
npm run dev
```

For a production build:

```bash
npm run build     # builds dist/, dist-server/ and dist-electron/
npm start         # builds again, then launches Electron
```

On Windows you can also double-click `start-crewdesk.cmd` after `npm install`. It starts the built app directly, which skips the build step, so run `npm run build` once first.

### All commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Backend, Vite dev server and Electron together |
| `npm run build` | Production build of the web UI, the server and the Electron main process |
| `npm start` | Build, then launch the desktop app |
| `npm run typecheck` | Typecheck the frontend, server and Electron projects |
| `npm test` | Run the test suite |
| `npm run build:web` | Web UI only |
| `npm run build:server` | Backend only |

---

## How it works

Three processes, one app:

- **Electron** opens the window, owns the tray icon and starts the backend on port `43110`.
- **The backend** (Express 5 + WebSocket + SQLite) holds every engine: the orchestrator that runs an agent turn, the sandboxed computer, the shared brain, the vault, the scheduler, standups and the protocol bridges.
- **The React app** talks to it over REST and a live WebSocket feed, so a running agent streams its steps into the UI as they happen.

Agents can call tools two ways: through the built-in engine, or through a local CLI you already have installed, spoken to over DeskLink/1.0 or ACP/1.0. The same server can also expose your agents to an editor like Zed or VS Code, so an IDE can hand work to the same crew.

```text
crewdesk/
├── assets/                  # App icon, tray icon and the SVG mark
├── screenshots/             # Screenshots used above
├── electron/                # desktop.ts (main process) and bridge.ts (preload)
├── public/                  # Web favicon
├── server/
│   ├── main.ts              # Entry point: starts HTTP + WebSocket and serves dist/
│   ├── app/                 # Dependency container and event bus
│   ├── agents/              # Orchestrator, run stream, brain, permissions, scheduler
│   ├── computer/            # Sandboxed agent computer and the browser driver
│   ├── meetings/            # Standups, meetings, voices and the local voice sidecar
│   ├── protocols/           # DeskLink/1.0 and ACP/1.0 clients, CLI and IDE discovery
│   ├── http/                # Router, request context and the six domain routers
│   ├── storage/             # SQLite database, schema, seed and the skill catalog
│   ├── skills/              # Built-in skill playbooks
│   ├── connectors/          # Composio hub
│   └── data/                # 283 skill templates and 1,000 prompt playbooks
├── src/
│   ├── bootstrap.tsx        # React entry
│   ├── app-root.tsx         # Root component
│   ├── shell/               # App shell and the view registry
│   ├── screens/             # One file per screen (*.view.tsx)
│   ├── chat/                # Chat stage, run trace, voice call, computer drawer
│   ├── dialogs/             # Onboarding, company, new bot and new channel (*.dialog.tsx)
│   ├── chrome/              # Title bar, sidebar, marks and pickers
│   ├── api/                 # Typed API client
│   ├── store/               # Central app store
│   ├── hooks/               # Live WebSocket hook
│   ├── i18n/                # English and Arabic strings
│   └── types/               # Shared model types
├── tests/                   # app.test.ts plus two manual check scripts
├── tools/                   # rename-product.py
└── tts/                     # Optional local voice engine (Python)
```

---

## Tests

```bash
npm test
```

The suite runs against a real server on a temporary database. It covers onboarding, company isolation, the encrypted vault, the DeskLink CLI bridge, the reviewer gate, the agent computer, WebSocket streaming, voice calls, permission classification, ACP streaming and permission routing, group chat turn taking, and the skill catalog.

At the time of writing: **24 tests, 23 passing, 1 skipped.** The skipped one checks how Windows launches Electron-based CLI shims, so it only runs on Windows.

---

## Voice engine (optional)

`tts/` holds a small Python sidecar with two CPU-only ONNX voices, one English and one Arabic. The server starts it automatically when Python is available and stops it when the app closes.

```bash
pip install -r tts/requirements.txt
```

The Arabic voice needs the CATT diacritizer model (about 89 MB) placed in `models/tiny-voca-arabic-frontend`. See [tts/README.md](tts/README.md) for the exact folders.

Turn it off with `CREWDESK_TTS_AUTOSTART=0`, point it at a specific interpreter with `CREWDESK_PYTHON`, and change its port with `CREWDESK_TTS_PORT` (default `43111`).

---

## Where your data lives

- The desktop app keeps its database and workspaces in `%APPDATA%\crewdesk\crewdesk-data`, the app's userData folder.
- Running the server on its own uses `~/.crewdesk`.
- Both can be overridden with `CREWDESK_DATA_DIR`. The backend port is `CREWDESK_PORT` (default `43110`).
- The vault is encrypted on disk with a key that never leaves the machine.
- Nothing is sent anywhere except the model provider or CLI you configure yourself.

To wipe everything, close the app and delete that folder. There is no cloud account and no sync.

---

## Renaming the product

If you fork this and want your own name on it, one command does the whole tree: UI strings, i18n, package name, env var prefixes, file names, imports and docs.

```bash
python3 tools/rename-product.py --from CrewDesk --to "Your Name"
```

Add `--dry-run` to see what it would touch first, or `--slug yourname` if the lowercase form should not be derived from the display name. The script checks its own work and exits non-zero if any trace of the old name is left.

---

<div align="center">
  <strong>CrewDesk</strong> · built and maintained by Ahmed Anwar
</div>

---

## Credits

The skill templates in the marketplace come from the public [agency-agents](https://github.com/msitarzewski/agency-agents) collection and are credited to it. Everything else in this repository, including the prompt playbooks, is written for CrewDesk.

---

## Licence

MIT. See [LICENSE](LICENSE). Use it, change it, ship it, just keep the copyright line.
