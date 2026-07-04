#!/usr/bin/env node

import { Command } from "commander";
import { startFlowLens } from "@flowlens/core";

const program = new Command();

program
  .name("flowlens")
  .description("🔍 FlowLens — Live UI interaction monitoring for Next.js")
  .version("1.0.0");

program
  .command("watch")
  .description("Start monitoring your Next.js app for live UI interactions")
  .option("-p, --port <port>", "Next.js dev server port", "3000")
  .option("-w, --ws-port <wsPort>", "WebSocket server port", "3001")
  .option("-d, --dir <directory>", "Directory of the Next.js app", ".")
  .action(async (options) => {
    const port = parseInt(options.port, 10);
    const wsPort = parseInt(options.wsPort, 10);
    const dir = options.dir;

    try {
      await startFlowLens({ port, wsPort, dir });
    } catch (err: any) {
      process.stderr.write(`\n✖ Failed to start FlowLens: ${err.message}\n`);
      process.exit(1);
    }
  });

program.parse(process.argv);
