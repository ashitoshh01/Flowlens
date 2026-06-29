# 🔍 FlowLens

**Live UI interaction monitoring for Next.js developers.**

FlowLens watches your running Next.js app and shows real-time interaction events in your terminal — clicks, navigation, form inputs, submissions — complete with component names, file paths, and visible UI hierarchy.

## ✨ Features

- 🖱 **Click tracking** — See exactly which element was clicked, its component, and file
- 🔀 **Navigation monitoring** — Tracks `pushState`, `replaceState`, and `popstate` events
- ⌨️ **Input detection** — Debounced input capture with password masking
- 📤 **Form submissions** — Logs form submit events with component context
- 🌳 **Visible UI tree** — IntersectionObserver-powered component visibility tracking
- 🎨 **Beautiful terminal output** — Color-coded, formatted events with chalk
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

## 📋 Terminal Output

```
🟢 FlowLens v1.0 — Watching http://localhost:3000
🌐 WebSocket Server running on ws://localhost:3001
════════════════════════════════════════════════════
✔ FlowLens is ready! Interact with your app to see events below.
════════════════════════════════════════════════════

[16:34:43] 🖱  CLICK
           Element    <button id="login-btn" type="submit">🔐 Sign In</button>
           Component  LoginForm
           File       src/app/components/LoginForm.tsx
           Page       /login
           Visible UI RootLayout › NavBar › LoginPage › LoginForm
────────────────────────────────────────────────────

[16:34:46] 🔀 NAVIGATE
           From       /login
           To         /dashboard
           Trigger    history.pushState()
────────────────────────────────────────────────────
```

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
6. The server renders each event beautifully in the terminal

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
