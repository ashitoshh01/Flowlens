import { WebSocketServer, type WebSocket } from "ws";
import { EventEmitter } from "node:events";
import chalk from "chalk";

export interface FlowLensEvent {
  type: "CLICK" | "NAVIGATE" | "INPUT" | "SUBMIT" | "VISIBLE_COMPONENTS";
  timestamp: number;
  payload: {
    element?: string;
    component?: string;
    file?: string;
    page?: string;
    visibleComponents?: string[];
    value?: string;
    from?: string;
    to?: string;
    trigger?: string;
  };
}

export class FlowLensWSServer extends EventEmitter {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();

  start(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.wss = new WebSocketServer({ port }, () => {
        console.log(
          chalk.cyan(`  🌐 WebSocket Server running on ${chalk.white(`ws://localhost:${port}`)}`)
        );
        resolve();
      });

      this.wss.on("error", (err) => {
        console.error(chalk.red(`  ✖ WebSocket server error: ${err.message}`));
        reject(err);
      });

      this.wss.on("connection", (ws: WebSocket) => {
        this.clients.add(ws);
        console.log(
          chalk.green(`  ✦ Browser agent connected ${chalk.dim(`(${this.clients.size} active)`)}`)
        );

        ws.on("message", (raw: Buffer) => {
          try {
            const event: FlowLensEvent = JSON.parse(raw.toString());
            this.emit("event", event);
          } catch {
            console.error(chalk.red("  ✖ Invalid event data received"));
          }
        });

        ws.on("close", () => {
          this.clients.delete(ws);
          console.log(
            chalk.yellow(`  ✦ Browser agent disconnected ${chalk.dim(`(${this.clients.size} active)`)}`)
          );
        });

        ws.on("error", (err) => {
          console.error(chalk.red(`  ✖ WebSocket client error: ${err.message}`));
          this.clients.delete(ws);
        });
      });
    });
  }

  stop(): void {
    for (const client of this.clients) {
      client.close();
    }
    this.clients.clear();

    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
  }
}
