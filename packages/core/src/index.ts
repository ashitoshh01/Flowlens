import { FlowLensWSServer, type FlowLensEvent } from "./ws-server.js";
import { startNextDev, stopNextDev } from "./watcher.js";
import { renderEvent, renderBanner, renderReady } from "./renderer.js";
import ora from "ora";

export type { FlowLensEvent };

export interface FlowLensOptions {
  port: number;
  wsPort: number;
  dir: string;
}

export async function startFlowLens(options: FlowLensOptions): Promise<void> {
  const { port, wsPort, dir } = options;

  // Show banner
  renderBanner(port, wsPort);

  // Start WebSocket server
  const wsServer = new FlowLensWSServer();
  await wsServer.start(wsPort);

  // Listen for events from browser agent
  wsServer.on("event", (event: FlowLensEvent) => {
    renderEvent(event);
  });

  // Start Next.js with a loading spinner
  const spinner = ora({
    text: "  Starting Next.js dev server...",
    color: "cyan",
    indent: 2,
  }).start();

  startNextDev({
    port,
    dir,
    onReady: () => {
      spinner.stop();
      renderReady();
    },
  });

  // Set up a timeout to stop spinner if Next.js takes too long to report ready
  setTimeout(() => {
    if (spinner.isSpinning) {
      spinner.stop();
      renderReady();
    }
  }, 30000);

  // Graceful shutdown
  const shutdown = () => {
    console.log("\n");
    const shutdownSpinner = ora({
      text: "  Shutting down FlowLens...",
      color: "yellow",
      indent: 2,
    }).start();

    stopNextDev();
    wsServer.stop();

    shutdownSpinner.succeed("  FlowLens stopped. Goodbye! 👋");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
