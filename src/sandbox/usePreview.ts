import { useEffect, useMemo, useRef, type RefObject } from "react";
import type { Files } from "@/worlds";
import { registerFrame, SANDBOX_URL, unregisterFrame } from "./frames";
import type { ConsoleLevel, HostMessage, SandboxMessage } from "./protocol";

export interface PreviewHandlers {
  onConsole?: (level: ConsoleLevel, text: string) => void;
  onStatus?: (status: "ok" | "error", message?: string) => void;
  onHeight?: (height: number) => void;
}

export interface PreviewApi {
  run(files: Files, entry: string): void;
  setDark(dark: boolean): void;
  reload(): void;
}

/**
 * Drives a sandbox <iframe>: loads the sandbox page, then posts the learner's files to it.
 * A message sent before the frame reports "ready" is held and delivered once it does.
 */
export function usePreview(iframeRef: RefObject<HTMLIFrameElement | null>, handlers: PreviewHandlers = {}): PreviewApi {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  const engine = useMemo(() => {
    let ready = false;
    let dark = false;
    let pending: HostMessage | null = null;

    const post = (msg: HostMessage) => iframeRef.current?.contentWindow?.postMessage(msg, "*");

    const handle = (m: SandboxMessage) => {
      const h = handlersRef.current;
      switch (m.type) {
        case "ready":
          ready = true;
          if (pending) post(pending);
          pending = null;
          break;
        case "console":
          h.onConsole?.(m.level, m.text);
          break;
        case "error":
          h.onStatus?.("error", m.message);
          break;
        case "rendered":
          h.onStatus?.("ok");
          break;
        case "height":
          h.onHeight?.(m.height);
          break;
      }
    };

    /** (Re)register the frame's window so its messages reach `handle`. Safe to call repeatedly. */
    const attach = () => {
      const win = iframeRef.current?.contentWindow;
      if (win) registerFrame(win, handle);
    };

    const load = (hash: string) => {
      const iframe = iframeRef.current;
      if (!iframe) return;
      ready = false;
      iframe.src = `${SANDBOX_URL}#${hash}`;
      attach();
    };

    const api: PreviewApi = {
      run(files, entry) {
        const msg: HostMessage = { __rq: true, type: "preview", files, entry, dark };
        if (ready) post(msg);
        else pending = msg;
      },
      setDark(value) {
        dark = value;
        if (ready) post({ __rq: true, type: "dark", dark });
      },
      reload() {
        load(`preview&${Date.now()}`);
      },
    };
    return { api, load, attach };
  }, [iframeRef]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    engine.load("preview");
    iframe.addEventListener("load", engine.attach);
    return () => {
      iframe.removeEventListener("load", engine.attach);
      unregisterFrame(iframe.contentWindow);
    };
  }, [engine, iframeRef]);

  return engine.api;
}
