import type { FlowLensEvent } from "./ws-server.js";
import type { FlowLensTUI } from "./tui.js";

let tuiInstance: FlowLensTUI | null = null;

export function setTUI(tui: FlowLensTUI): void {
  tuiInstance = tui;
}

export function renderEvent(event: FlowLensEvent): void {
  tuiInstance?.addEvent(event);
}

export function renderBanner(port: number, wsPort: number): void {
  // TUI handles this in the header bar now — no-op
}

export function renderReady(): void {
  // TUI handles this — no-op
}
