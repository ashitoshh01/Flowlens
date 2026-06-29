/**
 * FlowLens Browser Agent
 *
 * This script runs in the browser. It detects user interactions (clicks,
 * navigation, inputs, form submissions) and sends structured events to
 * the FlowLens WebSocket server for live terminal rendering.
 */

(function FlowLensAgentInit() {
  // Prevent double-initialization
  if ((window as any).__FLOWLENS_INITIALIZED__) return;
  (window as any).__FLOWLENS_INITIALIZED__ = true;

  const WS_URL = "ws://localhost:3001";
  const RECONNECT_INTERVAL = 2000;
  const INPUT_DEBOUNCE_MS = 500;

  let ws: WebSocket | null = null;
  let isConnected = false;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  // ─── Visible Components Tracking ───────────────────────
  const visibleComponents = new Set<string>();
  let observer: IntersectionObserver | null = null;

  function setupIntersectionObserver(): void {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const name = el.getAttribute("data-flowlens-component");
          if (!name) continue;

          if (entry.isIntersecting) {
            visibleComponents.add(name);
          } else {
            visibleComponents.delete(name);
          }
        }
      },
      { threshold: 0.1 }
    );

    observeAllComponents();

    // Re-observe when DOM changes (e.g., route changes add new components)
    const mutationObserver = new MutationObserver(() => {
      observeAllComponents();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  function observeAllComponents(): void {
    const elements = document.querySelectorAll("[data-flowlens-component]");
    for (const el of elements) {
      observer?.observe(el);
    }
  }

  function getVisibleComponents(): string[] {
    return Array.from(visibleComponents);
  }

  // ─── WebSocket Connection ──────────────────────────────
  function connect(): void {
    try {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        isConnected = true;
        console.log(
          "%c🟢 FlowLens Agent Connected",
          "color: #22c55e; font-weight: bold; font-size: 12px;"
        );
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
      };

      ws.onclose = () => {
        isConnected = false;
        console.log(
          "%c🔴 FlowLens Agent Disconnected — Reconnecting...",
          "color: #ef4444; font-weight: bold; font-size: 12px;"
        );
        scheduleReconnect();
      };

      ws.onerror = () => {
        // Suppress errors — they'll trigger onclose which handles reconnect
        ws?.close();
      };
    } catch {
      scheduleReconnect();
    }
  }

  function scheduleReconnect(): void {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, RECONNECT_INTERVAL);
  }

  function send(data: Record<string, unknown>): void {
    if (ws && isConnected && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }

  // ─── DOM Helpers ───────────────────────────────────────
  function getElementDescriptor(el: HTMLElement): string {
    const tag = el.tagName.toLowerCase();
    const parts: string[] = [];

    if (el.id) parts.push(`id="${el.id}"`);
    if (el.getAttribute("name")) parts.push(`name="${el.getAttribute("name")}"`);
    if (el.className && typeof el.className === "string") {
      const classes = el.className.trim();
      if (classes && classes.length < 60) {
        parts.push(`class="${classes}"`);
      }
    }
    if (el.getAttribute("type")) parts.push(`type="${el.getAttribute("type")}"`);

    const text = el.textContent?.trim();
    if (text && text.length <= 30 && tag !== "input" && tag !== "textarea") {
      return `<${tag} ${parts.join(" ")}>${text}</${tag}>`;
    }

    return `<${tag} ${parts.join(" ")} />`.replace(/\s+\/>/g, " />");
  }

  function findFlowLensComponent(el: HTMLElement): {
    component: string;
    file: string;
  } {
    let current: HTMLElement | null = el;
    while (current) {
      const component = current.getAttribute("data-flowlens-component");
      if (component) {
        return {
          component,
          file: current.getAttribute("data-flowlens-file") ?? "unknown",
        };
      }
      current = current.parentElement;
    }
    return { component: "Unknown", file: "unknown" };
  }

  // ─── Event Handlers ────────────────────────────────────

  // CLICK
  function handleClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (!target || !target.tagName) return;

    const { component, file } = findFlowLensComponent(target);

    send({
      type: "CLICK",
      timestamp: Date.now(),
      payload: {
        element: getElementDescriptor(target),
        component,
        file,
        page: window.location.pathname,
        visibleComponents: getVisibleComponents(),
      },
    });
  }

  // INPUT (debounced)
  const inputTimers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

  function handleInput(e: Event): void {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (!target || !target.tagName) return;
    if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA" && target.tagName !== "SELECT")
      return;

    // Clear existing timer for this element
    const existingTimer = inputTimers.get(target);
    if (existingTimer) clearTimeout(existingTimer);

    // Debounce
    const timer = setTimeout(() => {
      inputTimers.delete(target);

      const { component, file } = findFlowLensComponent(target);

      // Mask password fields
      const value = target.type === "password" ? "••••••••" : target.value;

      send({
        type: "INPUT",
        timestamp: Date.now(),
        payload: {
          element: getElementDescriptor(target),
          component,
          file,
          page: window.location.pathname,
          value,
          visibleComponents: getVisibleComponents(),
        },
      });
    }, INPUT_DEBOUNCE_MS);

    inputTimers.set(target, timer);
  }

  // SUBMIT
  function handleSubmit(e: SubmitEvent): void {
    const form = e.target as HTMLFormElement;
    if (!form) return;

    const { component, file } = findFlowLensComponent(form);

    send({
      type: "SUBMIT",
      timestamp: Date.now(),
      payload: {
        element: getElementDescriptor(form),
        component,
        file,
        page: window.location.pathname,
        visibleComponents: getVisibleComponents(),
      },
    });
  }

  // NAVIGATE
  let currentPath = window.location.pathname;

  function handleNavigation(trigger: string = "popstate"): void {
    const newPath = window.location.pathname;
    if (newPath === currentPath) return;

    const from = currentPath;
    currentPath = newPath;

    // Small delay to let new page components render and be observed
    setTimeout(() => {
      send({
        type: "NAVIGATE",
        timestamp: Date.now(),
        payload: {
          from,
          to: newPath,
          page: newPath,
          trigger,
          visibleComponents: getVisibleComponents(),
        },
      });
    }, 100);
  }

  // Patch history.pushState and replaceState to detect programmatic navigation
  function patchHistoryMethod(method: "pushState" | "replaceState"): void {
    const original = history[method].bind(history);
    history[method] = function (
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) {
      original(data, unused, url);
      handleNavigation(`history.${method}()`);
    };
  }

  // ─── Initialize ────────────────────────────────────────
  function init(): void {
    // Connect to WebSocket
    connect();

    // Set up intersection observer for visible component tracking
    setupIntersectionObserver();

    // Attach event listeners
    document.addEventListener("click", handleClick, true);
    document.addEventListener("input", handleInput, true);
    document.addEventListener("submit", handleSubmit, true);

    // Navigation tracking
    window.addEventListener("popstate", () => handleNavigation("popstate"));
    patchHistoryMethod("pushState");
    patchHistoryMethod("replaceState");

    console.log(
      "%c🔍 FlowLens Agent Loaded",
      "color: #a855f7; font-weight: bold; font-size: 12px;"
    );
  }

  // Wait for DOM to be ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
