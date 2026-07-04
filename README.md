# 🔍 FlowLens

**Live UI interaction monitoring for Next.js developers.**

FlowLens watches your running Next.js app and shows real-time interaction events in your terminal — clicks, navigation, form inputs, submissions — complete with component names, file paths, and visible UI hierarchy.

## ✨ Features

- 🖱 **Click tracking** — See exactly which element was clicked, its component, and file
- 🔀 **Navigation monitoring** — Tracks `pushState`, `replaceState`, and `popstate` events
- ⌨️ **Input detection** — Debounced input capture with password masking
- 📤 **Form submissions** — Logs form submit events with component context
- 🌳 **Visible UI tree** — IntersectionObserver-powered component visibility tracking
- 📊 **Interactive TUI Dashboard** — Full-screen, navigable terminal UI built with `neo-blessed`
- ♻️ **Auto-reconnect** — Browser agent reconnects automatically if WebSocket drops
- 🧹 **Graceful shutdown** — Ctrl+C cleanly kills both FlowLens and Next.js

## 📦 Project Structure

```
flowlens/
├── cli/                          # Commander.js CLI (flowlens watch)
├── packages/
│   ├── core/                     # Watcher, WebSocket server, renderer
│   └── browser-agent/            # Browser script (IIFE bundle)
├── plugins/
│   └── next/                     # Next.js plugin for auto-injection
└── apps/
    └── demo/                     # Demo Next.js 14 app
```

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build:all

# Run FlowLens with the demo app
node cli/dist/index.js watch --dir apps/demo
```

Then open http://localhost:3000 and interact with the app. Watch your terminal light up!

## 📊 Interactive TUI Dashboard

FlowLens features a full-screen, interactive Terminal UI (TUI) built with `neo-blessed`, replacing standard console logs with a structured, navigable dashboard.

### Dashboard Layout

- **🟢 Header:** Displays connection status, active ports, and connected browser agents.
- **📋 Live Events (Left Panel):** A scrolling list of real-time events showing time, event type (🖱 CLICK, 🔀 NAV, ⌨ INPUT, 📤 SUBMIT), and the active page.
- **🔍 Event Detail (Right Panel):** Select an event to see deep details:
  - What was clicked/typed
  - Exact React component name
  - Source file path
  - Currently visible components (IntersectionObserver UI tree)
- **📈 Stats Bar (Bottom Panel):** Live counters for Total Events, Clicks, Navigations, Inputs, Submits, and the Active Page.

### Keyboard Controls

- `↑` / `↓` : Navigate the event list
- `Enter` : Select an event to view full details
- `C` : Clear all events
- `Q` or `Ctrl+C` : Quit FlowLens and cleanly shut down Next.js

## 🔧 CLI Options

```bash
flowlens watch [options]

Options:
  -p, --port <port>       Next.js dev server port (default: 3000)
  -w, --ws-port <wsPort>  WebSocket server port (default: 3001)
  -d, --dir <directory>   Directory of the Next.js app (default: ".")
```

## 🏗️ How It Works

1. CLI starts the WebSocket server on port 3001
2. CLI spawns `npm run dev` in the target Next.js app directory
3. The `@flowlens/next` plugin injects the browser agent into every page via webpack
4. When a user opens the app, the agent connects to the WebSocket server
5. User interactions are captured, annotated with component/file metadata, and sent to the server
6. The TUI dashboard renders live events and detailed metadata in the terminal

## 🧩 Adding FlowLens to Your App

1. Add `data-flowlens-component` and `data-flowlens-file` attributes to your JSX components:

```tsx
export default function MyComponent() {
  return (
    <div
      data-flowlens-component="MyComponent"
      data-flowlens-file="components/MyComponent.tsx"
    >
      {/* ... */}
    </div>
  );
}
```

2. Wrap your `next.config.mjs` with the FlowLens plugin:

```js
import { withFlowLens } from "@flowlens/next";

const nextConfig = { /* your config */ };
export default withFlowLens(nextConfig);
```

## 📄 License

MIT
