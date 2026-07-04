import blessed from "neo-blessed";
import type { FlowLensEvent } from "./ws-server.js";

// Format time
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export class FlowLensTUI {
  private screen: blessed.Widgets.Screen;
  private header: blessed.Widgets.BoxElement;
  private eventList: blessed.Widgets.ListTableElement;
  private eventDetail: blessed.Widgets.BoxElement;
  private statsBar: blessed.Widgets.BoxElement;

  private events: FlowLensEvent[] = [];
  private stats = {
    clicks: 0,
    navs: 0,
    inputs: 0,
    submits: 0,
    activePage: "/"
  };
  private port: number;
  private wsPort: number;
  private agentCount = 0;

  constructor(port: number, wsPort: number) {
    this.port = port;
    this.wsPort = wsPort;

    this.screen = blessed.screen({
      smartCSR: true,
      title: "FlowLens"
    });

    // HEADER BAR
    this.header = blessed.box({
      parent: this.screen,
      top: 0,
      left: 0,
      width: "100%",
      height: 3,
      content: this.getHeaderContent(),
      style: {
        bg: "green",
        fg: "white"
      },
      tags: true
    });

    // PANEL 1: LEFT — Event List
    this.eventList = blessed.listtable({
      parent: this.screen,
      top: 3,
      left: 0,
      width: "45%",
      height: "90%",
      border: { type: "line" },
      label: " LIVE EVENTS ",
      keys: true,
      vi: true,
      mouse: true,
      scrollable: true,
      style: {
        header: { fg: "cyan", bold: true },
        cell: { fg: "white" },
        selected: { bg: "cyan", fg: "black" },
        item: { fg: "white" }
      },
      tags: true,
      align: "left"
    });

    // PANEL 2: RIGHT — Event Detail
    this.eventDetail = blessed.box({
      parent: this.screen,
      top: 3,
      right: 0,
      width: "55%",
      height: "90%",
      border: { type: "line" },
      label: " EVENT DETAIL ",
      scrollable: true,
      alwaysScroll: true,
      keys: true,
      vi: true,
      mouse: true,
      content: "  Select an event from the left panel\n  to see full details here.",
      tags: true
    });

    // PANEL 3: BOTTOM — Stats Bar
    this.statsBar = blessed.box({
      parent: this.screen,
      bottom: 0,
      left: 0,
      width: "100%",
      height: "10%",
      content: this.getStatsContent(),
      style: {
        bg: "black",
        fg: "white"
      },
      tags: true
    });

    // Set headers
    this.eventList.setData([["#", "TIME", "TYPE", "PAGE"]]);

    // Focus left panel
    this.eventList.focus();

    // KEYBOARD SHORTCUTS
    this.screen.key(["up"], () => {
      this.eventList.up(1);
      // Determine index based on the selected row (ignoring header)
      const index = this.eventList.selected - 1;
      this.selectEvent(index);
      this.screen.render();
    });

    this.screen.key(["down"], () => {
      this.eventList.down(1);
      const index = this.eventList.selected - 1;
      this.selectEvent(index);
      this.screen.render();
    });

    this.screen.key(["enter"], () => {
      const index = this.eventList.selected - 1;
      this.selectEvent(index);
      this.eventDetail.focus();
    });

    this.screen.key(["c"], () => {
      this.clearEvents();
    });

    this.screen.key(["q", "C-c"], () => {
      this.destroy();
      this.onQuit();
    });

    // Initial render
    this.screen.render();
  }

  public onQuit: () => void = () => { process.exit(0); };

  private getHeaderContent() {
    return `  🟢 FlowLens v1.0 — Watching http://localhost:${this.port}  \n  WebSocket: ws://localhost:${this.wsPort}  |  Connected Agents: ${this.agentCount}`;
  }

  private getStatsContent() {
    const total = this.events.length;
    const { clicks, navs, inputs, submits, activePage } = this.stats;
    return `  Total Events: ${total}  |  🖱 Clicks: ${clicks}  |  🔀 Navigations: ${navs}  |  ⌨ Inputs: ${inputs}  |  📤 Submits: ${submits}  |  Active Page: ${activePage}\n  [{↑↓}] Navigate   [Enter] Select   [C] Clear all   [Q] Quit`;
  }

  updateAgentCount(count: number) {
    this.agentCount = count;
    this.header.setContent(this.getHeaderContent());
    this.screen.render();
  }

  addEvent(event: FlowLensEvent) {
    this.events.push(event);

    // Update stats
    if (event.type === "CLICK") this.stats.clicks++;
    if (event.type === "NAVIGATE") this.stats.navs++;
    if (event.type === "INPUT") this.stats.inputs++;
    if (event.type === "SUBMIT") this.stats.submits++;
    
    // active page logic
    if (event.type === "NAVIGATE" && event.payload.to) {
      this.stats.activePage = event.payload.to;
    } else if (event.payload.page) {
      this.stats.activePage = event.payload.page;
    }

    this.statsBar.setContent(this.getStatsContent());

    const isAtBottom = this.eventList.selected === this.events.length - 1; // before adding this event, length was events.length - 1, and with header it corresponds to selected index

    const rows = [
      ["#", "TIME", "TYPE", "PAGE"],
      ...this.events.map((e, i) => this.renderEventRow(e, i))
    ];
    this.eventList.setData(rows);

    if (isAtBottom || this.events.length === 1) {
      this.eventList.select(this.events.length);
      this.eventList.setScroll(this.eventList.items.length);
    }

    this.screen.render();
  }

  selectEvent(index: number) {
    if (index >= 0 && index < this.events.length) {
      const event = this.events[index];
      this.eventDetail.setContent(this.renderEventDetail(event));
      this.screen.render();
    }
  }

  clearEvents() {
    this.events = [];
    this.stats = { clicks: 0, navs: 0, inputs: 0, submits: 0, activePage: "/" };
    this.eventList.setData([["#", "TIME", "TYPE", "PAGE"]]);
    this.eventDetail.setContent("  Select an event from the left panel\n  to see full details here.");
    this.statsBar.setContent(this.getStatsContent());
    this.screen.render();
  }

  destroy() {
    this.screen.destroy();
  }

  init() {
    this.screen.render();
  }

  private renderEventRow(event: FlowLensEvent, index: number): string[] {
    const time = formatTime(event.timestamp);
    let typeIcon = "";
    if (event.type === "CLICK") typeIcon = "🖱 CLICK";
    else if (event.type === "NAVIGATE") typeIcon = "🔀 NAV";
    else if (event.type === "INPUT") typeIcon = "⌨ INPUT";
    else if (event.type === "SUBMIT") typeIcon = "📤 SUBMIT";
    else typeIcon = event.type;

    const page = event.payload.page || event.payload.to || "/";
    return [String(index + 1), time, typeIcon, page];
  }

  private renderEventDetail(event: FlowLensEvent): string {
    const { payload } = event;

    if (event.type === "CLICK") {
      let visible = "";
      if (payload.visibleComponents && payload.visibleComponents.length > 0) {
        visible = `\n{bold}CURRENTLY VISIBLE ON SCREEN{/bold}\n{yellow-fg}►{/yellow-fg} {cyan-fg}${payload.visibleComponents[0]}{/cyan-fg}`;
        for (let i = 1; i < payload.visibleComponents.length; i++) {
          const indent = " ".repeat(4 + (i - 1) * 2);
          visible += `\n${indent}{grey-fg}└──{/grey-fg} {cyan-fg}${payload.visibleComponents[i]}{/cyan-fg}`;
        }
      }

      return `{bold}{white-fg}🖱  User clicked a button{/white-fg}{/bold}
{grey-fg}─────────────────────────────────────────{/grey-fg}

{bold}WHAT WAS CLICKED{/bold}
{yellow-fg}►{/yellow-fg} {cyan-fg}${payload.element || "an element"}{/cyan-fg}
  {grey-fg}(${payload.element || "<element>"}){/grey-fg}

{bold}COMPONENT & LOCATION{/bold}
{yellow-fg}►{/yellow-fg} Component  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.component || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} File       {grey-fg}→{/grey-fg}  {cyan-fg}${payload.file || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} Page       {grey-fg}→{/grey-fg}  {cyan-fg}${payload.page || "N/A"}{/cyan-fg}
${visible}`;
    }

    if (event.type === "NAVIGATE") {
      let visible = "";
      if (payload.visibleComponents && payload.visibleComponents.length > 0) {
        visible = `\n{bold}WHAT LOADED ON SCREEN{/bold}\n{yellow-fg}►{/yellow-fg} {cyan-fg}${payload.visibleComponents[0]}{/cyan-fg}`;
        for (let i = 1; i < payload.visibleComponents.length; i++) {
          const indent = " ".repeat(4 + (i - 1) * 2);
          visible += `\n${indent}{grey-fg}└──{/grey-fg} {cyan-fg}${payload.visibleComponents[i]}{/cyan-fg}`;
        }
      }

      return `{bold}{white-fg}🔀 User navigated to a new page{/white-fg}{/bold}
{grey-fg}─────────────────────────────────────────{/grey-fg}

{bold}NAVIGATION{/bold}
{yellow-fg}►{/yellow-fg} From  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.from || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} To    {grey-fg}→{/grey-fg}  {cyan-fg}${payload.to || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} How   {grey-fg}→{/grey-fg}  {cyan-fg}${payload.trigger || "N/A"}{/cyan-fg}
${visible}`;
    }

    if (event.type === "INPUT") {
      return `{bold}{white-fg}⌨  User typed into a field{/white-fg}{/bold}
{grey-fg}─────────────────────────────────────────{/grey-fg}

{bold}WHAT WAS TYPED{/bold}
{yellow-fg}►{/yellow-fg} Field  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.element || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} Value  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.value || "N/A"}{/cyan-fg}

{bold}COMPONENT & LOCATION{/bold}
{yellow-fg}►{/yellow-fg} Component  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.component || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} Page       {grey-fg}→{/grey-fg}  {cyan-fg}${payload.page || "N/A"}{/cyan-fg}`;
    }

    if (event.type === "SUBMIT") {
      return `{bold}{white-fg}📤 User submitted a form{/white-fg}{/bold}
{grey-fg}─────────────────────────────────────────{/grey-fg}

{bold}FORM SUBMITTED{/bold}
{yellow-fg}►{/yellow-fg} Element    {grey-fg}→{/grey-fg}  {cyan-fg}${payload.element || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} Component  {grey-fg}→{/grey-fg}  {cyan-fg}${payload.component || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} File       {grey-fg}→{/grey-fg}  {cyan-fg}${payload.file || "N/A"}{/cyan-fg}
{yellow-fg}►{/yellow-fg} Page       {grey-fg}→{/grey-fg}  {cyan-fg}${payload.page || "N/A"}{/cyan-fg}`;
    }

    return JSON.stringify(event, null, 2);
  }
}
