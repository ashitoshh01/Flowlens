import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import chalk from "chalk";

let childProcess: ChildProcess | null = null;

export interface WatcherOptions {
  port: number;
  dir: string;
  onReady?: () => void;
}

export function startNextDev(options: WatcherOptions): ChildProcess {
  const { port, dir, onReady } = options;
  const cwd = path.resolve(dir);

  console.log(
    chalk.dim(`\n  ▶ Starting Next.js dev server in ${chalk.white(cwd)}...\n`)
  );

  const child = spawn("npm", ["run", "dev", "--", "--port", String(port)], {
    cwd,
    stdio: ["pipe", "pipe", "pipe"],
    shell: true,
    env: { ...process.env, FORCE_COLOR: "1" },
  });

  childProcess = child;

  let isReady = false;

  child.stdout?.on("data", (data: Buffer) => {
    const text = data.toString().trim();
    if (text) {
      // Prefix Next.js output with a dim marker
      const lines = text.split("\n");
      for (const line of lines) {
        console.log(chalk.dim(`  │ ${chalk.gray("[next]")} ${line}`));
      }

      // Detect when Next.js is ready
      if (!isReady && (text.includes("Ready in") || text.includes("localhost"))) {
        isReady = true;
        onReady?.();
      }
    }
  });

  child.stderr?.on("data", (data: Buffer) => {
    const text = data.toString().trim();
    if (text) {
      const lines = text.split("\n");
      for (const line of lines) {
        console.log(chalk.dim(`  │ ${chalk.red("[next]")} ${line}`));
      }
    }
  });

  child.on("error", (err) => {
    console.error(chalk.red(`\n  ✖ Failed to start Next.js: ${err.message}\n`));
  });

  child.on("exit", (code, signal) => {
    if (signal !== "SIGTERM" && signal !== "SIGINT") {
      console.log(
        chalk.yellow(`\n  ⚠ Next.js process exited with code ${code}\n`)
      );
    }
    childProcess = null;
  });

  return child;
}

export function stopNextDev(): void {
  if (childProcess) {
    console.log(chalk.dim("\n  ■ Stopping Next.js dev server..."));
    childProcess.kill("SIGTERM");

    // Force kill after 5 seconds if it doesn't stop gracefully
    const forceKillTimer = setTimeout(() => {
      if (childProcess && !childProcess.killed) {
        childProcess.kill("SIGKILL");
      }
    }, 5000);

    childProcess.on("exit", () => {
      clearTimeout(forceKillTimer);
    });

    childProcess = null;
  }
}
