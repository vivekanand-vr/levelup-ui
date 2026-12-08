import { isSandboxMessage, type SandboxMessage } from "./protocol";

/** Where the static sandbox page is served (copied from public/sandbox). */
export const SANDBOX_URL = `${import.meta.env.BASE_URL}sandbox/sandbox.html`;

type Handler = (message: SandboxMessage) => void;

/**
 * One window "message" listener for every sandbox iframe on the page.
 * A frame registers itself by its contentWindow; messages are routed by `event.source`.
 */
const handlers = new Map<Window, Handler>();

function onMessage(event: MessageEvent) {
  if (!isSandboxMessage(event.data) || !event.source) return;
  handlers.get(event.source as Window)?.(event.data);
}

if (typeof window !== "undefined") {
  window.addEventListener("message", onMessage);
  import.meta.hot?.dispose(() => window.removeEventListener("message", onMessage));
}

export function registerFrame(win: Window, handler: Handler): void {
  handlers.set(win, handler);
}

export function unregisterFrame(win: Window | null | undefined): void {
  if (win) handlers.delete(win);
}
