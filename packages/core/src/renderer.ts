import chalk from "chalk";
import type { FlowLensEvent } from "./ws-server.js";

// ── Constants ────────────────────────────────────────────────
const BOX_WIDTH = 64;
const INNER_WIDTH = BOX_WIDTH - 4; // 60 chars between "║  " and "  ║"

// ── Time Formatter ───────────────────────────────────────────
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// ── Box Drawing Helpers ──────────────────────────────────────

function boxTop(): string {
  return chalk.gray("╔" + "═".repeat(BOX_WIDTH - 2) + "╗");
}

function boxDivider(): string {
  return chalk.gray("╠" + "═".repeat(BOX_WIDTH - 2) + "╣");
}

function boxBottom(): string {
  return chalk.gray("╚" + "═".repeat(BOX_WIDTH - 2) + "╝");
}

function boxLine(content: string): string {
  // Strip ANSI codes to measure visible length
  const visible = stripAnsi(content);
  const padding = Math.max(0, INNER_WIDTH - visible.length);
  return chalk.gray("║") + "  " + content + " ".repeat(padding) + "  " + chalk.gray("║");
}

function boxEmpty(): string {
  return chalk.gray("║") + " ".repeat(BOX_WIDTH - 2) + chalk.gray("║");
}

function boxTitle(left: string, right: string): string {
  const leftVisible = stripAnsi(left);
  const rightVisible = stripAnsi(right);
  const gap = Math.max(1, INNER_WIDTH - leftVisible.length - rightVisible.length);
  return chalk.gray("║") + "  " + left + " ".repeat(gap) + right + "  " + chalk.gray("║");
}

// ── ANSI Strip Helper ────────────────────────────────────────
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1B\[[0-9;]*m/g, "");
}

// ── Formatting Helpers ───────────────────────────────────────

const bullet = chalk.yellow("►");
const arrow = chalk.dim("→");
const cyan = chalk.cyan;
const sectionHeader = chalk.bold.white;

function renderComponentTree(components: string[]): string[] {
  const lines: string[] = [];
  if (!components || components.length === 0) return lines;

  lines.push(boxLine(`${bullet} ${cyan(components[0])}`));
  for (let i = 1; i < components.length; i++) {
    const indent = " ".repeat(4 + (i - 1) * 2);
    lines.push(boxLine(`${indent}└── ${cyan(components[i])}`));
  }
  return lines;
}

// ── Event Renderers ──────────────────────────────────────────

function renderClick(event: FlowLensEvent): void {
  const { payload } = event;
  const time = formatTime(event.timestamp);
  const elementDesc = payload.element || "an element";
  const elementTag = payload.element || "<element>";

  const lines: string[] = [];
  lines.push("");
  lines.push(boxTop());
  lines.push(boxTitle("🖱  User clicked a button", chalk.dim(time)));
  lines.push(boxDivider());
  lines.push(boxEmpty());

  // WHAT WAS CLICKED
  lines.push(boxLine(sectionHeader("WHAT WAS CLICKED")));
  const clickLabel = payload.element
    ? `${bullet} "${payload.component || "element"}"  (${cyan(elementTag)})`
    : `${bullet} ${cyan(elementDesc)}`;
  lines.push(boxLine(clickLabel));
  lines.push(boxEmpty());

  // COMPONENT & LOCATION
  lines.push(boxLine(sectionHeader("COMPONENT & LOCATION")));
  if (payload.component) {
    lines.push(boxLine(`${bullet} Component  ${arrow}  ${cyan(payload.component)}`));
  }
  if (payload.file) {
    lines.push(boxLine(`${bullet} File       ${arrow}  ${cyan(payload.file)}`));
  }
  if (payload.page) {
    lines.push(boxLine(`${bullet} Page       ${arrow}  ${cyan(payload.page)}`));
  }
  lines.push(boxEmpty());

  // CURRENTLY VISIBLE ON SCREEN
  if (payload.visibleComponents && payload.visibleComponents.length > 0) {
    lines.push(boxLine(sectionHeader("CURRENTLY VISIBLE ON SCREEN")));
    lines.push(...renderComponentTree(payload.visibleComponents));
    lines.push(boxEmpty());
  }

  lines.push(boxBottom());
  console.log(lines.join("\n"));
}

function renderNavigate(event: FlowLensEvent): void {
  const { payload } = event;
  const time = formatTime(event.timestamp);

  const lines: string[] = [];
  lines.push("");
  lines.push(boxTop());
  lines.push(boxTitle("🔀 User navigated to a new page", chalk.dim(time)));
  lines.push(boxDivider());
  lines.push(boxEmpty());

  // NAVIGATION
  lines.push(boxLine(sectionHeader("NAVIGATION")));
  if (payload.from) {
    lines.push(boxLine(`${bullet} From  ${arrow}  ${cyan(payload.from)}`));
  }
  if (payload.to) {
    lines.push(boxLine(`${bullet} To    ${arrow}  ${cyan(payload.to)}`));
  }
  if (payload.trigger) {
    lines.push(boxLine(`${bullet} How   ${arrow}  ${cyan(payload.trigger)}`));
  }
  lines.push(boxEmpty());

  // WHAT LOADED ON SCREEN
  if (payload.visibleComponents && payload.visibleComponents.length > 0) {
    lines.push(boxLine(sectionHeader("WHAT LOADED ON SCREEN")));
    lines.push(...renderComponentTree(payload.visibleComponents));
    lines.push(boxEmpty());
  }

  lines.push(boxBottom());
  console.log(lines.join("\n"));
}

function renderInput(event: FlowLensEvent): void {
  const { payload } = event;
  const time = formatTime(event.timestamp);

  const lines: string[] = [];
  lines.push("");
  lines.push(boxTop());
  lines.push(boxTitle("⌨  User typed into a field", chalk.dim(time)));
  lines.push(boxDivider());
  lines.push(boxEmpty());

  // WHAT WAS TYPED
  lines.push(boxLine(sectionHeader("WHAT WAS TYPED")));
  if (payload.element) {
    lines.push(boxLine(`${bullet} Field    ${arrow}  ${cyan(payload.element)}`));
  }
  if (payload.value) {
    lines.push(boxLine(`${bullet} Value    ${arrow}  ${cyan(payload.value)}`));
  }
  lines.push(boxEmpty());

  // COMPONENT & LOCATION
  lines.push(boxLine(sectionHeader("COMPONENT & LOCATION")));
  if (payload.component) {
    lines.push(boxLine(`${bullet} Component  ${arrow}  ${cyan(payload.component)}`));
  }
  if (payload.page) {
    lines.push(boxLine(`${bullet} Page       ${arrow}  ${cyan(payload.page)}`));
  }
  lines.push(boxEmpty());

  lines.push(boxBottom());
  console.log(lines.join("\n"));
}

function renderSubmit(event: FlowLensEvent): void {
  const { payload } = event;
  const time = formatTime(event.timestamp);

  const lines: string[] = [];
  lines.push("");
  lines.push(boxTop());
  lines.push(boxTitle("📤 User submitted a form", chalk.dim(time)));
  lines.push(boxDivider());
  lines.push(boxEmpty());

  // FORM SUBMITTED
  lines.push(boxLine(sectionHeader("FORM SUBMITTED")));
  if (payload.element) {
    lines.push(boxLine(`${bullet} Element    ${arrow}  ${cyan(payload.element)}`));
  }
  if (payload.component) {
    lines.push(boxLine(`${bullet} Component  ${arrow}  ${cyan(payload.component)}`));
  }
  if (payload.file) {
    lines.push(boxLine(`${bullet} File       ${arrow}  ${cyan(payload.file)}`));
  }
  if (payload.page) {
    lines.push(boxLine(`${bullet} Page       ${arrow}  ${cyan(payload.page)}`));
  }
  lines.push(boxEmpty());

  lines.push(boxBottom());
  console.log(lines.join("\n"));
}

// ── Main Exports ─────────────────────────────────────────────

export function renderEvent(event: FlowLensEvent): void {
  switch (event.type) {
    case "CLICK":
      renderClick(event);
      break;
    case "NAVIGATE":
      renderNavigate(event);
      break;
    case "INPUT":
      renderInput(event);
      break;
    case "SUBMIT":
      renderSubmit(event);
      break;
    case "VISIBLE_COMPONENTS":
      // Silent — just tracking, don't clutter output
      return;
    default:
      console.log(chalk.dim(`  [${formatTime(event.timestamp)}] Unknown event: ${event.type}`));
  }
}

export function renderBanner(port: number, wsPort: number): void {
  console.log("");
  console.log(
    chalk.bold.green("  🟢 FlowLens v1.0") +
      chalk.dim(" — Watching ") +
      chalk.white(`http://localhost:${port}`)
  );
}

export function renderReady(): void {
  const sep = chalk.dim("  ════════════════════════════════════════════════════");
  console.log("");
  console.log(sep);
  console.log(
    chalk.bold.green("  ✔ FlowLens is ready!") +
      chalk.dim(" Interact with your app to see events below.")
  );
  console.log(sep);
}
