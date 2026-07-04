import { FlowLensWSServer, type FlowLensEvent } from "./ws-server.js";
import { startNextDev, stopNextDev } from "./watcher.js";
import { renderEvent, renderBanner, renderReady, setTUI } from "./renderer.js";
import { FlowLensTUI } from "./tui.js";

export type { FlowLensEvent };

export interface FlowLensOptions {
  port: number;
  wsPort: number;
  dir: string;
}

export async function startFlowLens(options: FlowLensOptions): Promise<void> {
  const { port, wsPort, dir } = options;

  // Initialize TUI
  const tui = new FlowLensTUI(port, wsPort);
  setTUI(tui);
  tui.init();

  // Override console.log to intercept logs without breaking TUI
  const originalLog = console.log;
  console.log = (...args: any[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : String(args[0]);
    if (msg.includes('Browser agent connected') || msg.includes('Browser agent disconnected')) {
      const match = msg.match(/\((\d+)\s+active\)/);
      if (match && match[1]) {
        tui.updateAgentCount(parseInt(match[1], 10));
      }
    }
  };

  // Override console.error
  const originalError = console.error;
  console.error = (...args: any[]) => {
    // Suppressed to not break TUI
  };

  // Show banner (now no-op via renderer.ts)
  renderBanner(port, wsPort);

  // Start WebSocket server
  const wsServer = new FlowLensWSServer();
  await wsServer.start(wsPort);

  // Listen for events from browser agent
  wsServer.on("event", (event: FlowLensEvent) => {
    renderEvent(event);
  });

  startNextDev({
    port,
    dir,
    onReady: () => {
      renderReady();
    },
  });

  // Graceful shutdown
  const shutdown = () => {
    stopNextDev();
    wsServer.stop();
    tui.destroy();
    process.exit(0);
  };

  tui.onQuit = shutdown;

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
