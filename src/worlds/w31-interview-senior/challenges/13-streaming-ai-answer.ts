import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-13",
  title: "Streaming AI answer",
  difficulty: 4,
  companies: ["Intuit"],
  prompt: `<p>Show an AI answer while it is being written. <code>ask(question, { signal })</code> in <code>api.js</code> resolves to a response like the one from <code>fetch</code>: <code>ok</code>, <code>status</code> and a <code>body</code> that is a <code>ReadableStream</code> of bytes. Each line of the text is JSON: <code>{"text":"Hel"}</code>, and at the very end <code>{"done":true}</code>.</p>
<ul>
<li>A box labelled <b>Question</b> and a button <b>Ask</b>. The answer grows in an element with <code>data-testid="answer"</code>. While it runs, Ask is disabled.</li>
<li>The network cuts the bytes <b>anywhere</b>: in the middle of a line, or of a letter such as é.</li>
<li>Lines that are not valid JSON are skipped, the rest is shown.</li>
<li>If the response is not <code>ok</code> or the request fails, show <b>Could not get an answer</b>. If the stream breaks, or ends without <code>done</code>, keep the text and show <b>The answer was cut off</b>.</li>
<li>A new question replaces the old answer.</li>
</ul>`,
  hint: [
    `Read with <code>const reader = body.getReader()</code> and <code>await reader.read()</code> in a loop. <code>decoder.decode(value, { stream: true })</code> keeps half a letter for the next chunk.`,
    `Keep a text buffer: split it at <code>\\n</code>, work on all parts except the last, and keep that one for the next chunk.`,
  ],
  files: {
    "App.jsx": `import { ask } from "./api";

export default function App() {
  // TODO
  return <button>Ask</button>;
}
`,
    "api.js": `// The pretend server. Tests change these settings. \`chunks\` are texts or bytes; an Error breaks the stream.
export const server = {
  delay: 120,
  status: 200,
  chunks: null,
  aborted: 0,
};

const DEMO = '{"text":"React "}\\n{"text":"keeps the DOM "}\\n{"te' + '|xt":"in step with "}\\n|{"text":"your state."}\\n{"done":true}\\n';

export async function ask(question, { signal } = {}) {
  const { delay, status, chunks } = server;
  const parts = chunks ?? DEMO.split("|");
  await new Promise((resolve) => setTimeout(resolve, delay));
  const encoder = new TextEncoder();
  let i = 0;
  const body = new ReadableStream({
    async pull(controller) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      if (signal?.aborted) {
        server.aborted++;
        return controller.error(new DOMException("Aborted", "AbortError"));
      }
      if (i === parts.length) return controller.close();
      const part = parts[i++];
      if (part instanceof Error) return controller.error(part);
      controller.enqueue(typeof part === "string" ? encoder.encode(part) : part);
    },
  });
  return { ok: status < 400, status, body };
}
`,
  },
  tests: `
import { server } from "./api";
const start = (over) => { Object.assign(server, { delay: 5, status: 200, chunks: null, aborted: 0 }, over); return render(<App />); };
const askFor = async (q = "Why React?") => { const b = screen.getByLabelText("Question"); await user.clear(b); await user.type(b, q); await user.click(screen.getByRole("button", { name: "Ask" })); };
const answer = () => screen.queryByTestId("answer")?.textContent ?? "";
const idle = () => waitFor(() => expect(screen.getByRole("button", { name: "Ask" })).toBeEnabled());
test("shows the answer while it arrives", async () => {
  start({ delay: 60, chunks: ['{"text":"One "}\\n', '{"text":"two "}\\n', '{"text":"three"}\\n{"done":true}\\n'] });
  await askFor();
  expect(screen.getByRole("button", { name: "Ask" })).toBeDisabled();
  await waitFor(() => expect(answer()).toBe("One "), { interval: 10 });
  await waitFor(() => expect(answer()).toBe("One two "), { interval: 10 });
  await idle();
  expect(answer()).toBe("One two three");
  expect(screen.queryByText("The answer was cut off")).toBeNull();
});
test("survives cuts anywhere", async () => {
  const bytes = new TextEncoder().encode('{"text":"Café "}\\n{"text":"crème 🍓"}\\n{"done":true}\\n');
  start({ delay: 0, chunks: [...bytes].map((b) => new Uint8Array([b])) });
  await askFor();
  await idle();
  expect(answer()).toBe("Café crème 🍓");
  expect(screen.queryByText("The answer was cut off")).toBeNull();
});
test("skips broken lines, and does not need a line break at the end", async () => {
  start({ chunks: ['{"text":"A"}\\n\\n{"text":\\nnull\\n{"text":"B"}\\n', '{"done":true}'] });
  await askFor();
  await idle();
  expect(answer()).toBe("AB");
  expect(screen.queryByText("The answer was cut off")).toBeNull();
});
test("says when it could not start", async () => {
  start({ status: 500 });
  await askFor();
  expect(await screen.findByText("Could not get an answer")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Ask" })).toBeEnabled();
});
test("keeps the text when the stream breaks or just ends", async () => {
  start({ chunks: ['{"text":"Half"}\\n', new Error("network")] });
  await askFor();
  expect(await screen.findByText("The answer was cut off")).toBeInTheDocument();
  expect(answer()).toBe("Half");
  server.chunks = ['{"text":"Other"}\\n'];
  await askFor("Again?");
  expect(await screen.findByText("The answer was cut off")).toBeInTheDocument();
  expect(answer()).toBe("Other");
});`,
  followUps: [
    {
      title: "Stop",
      prompt: `<p>While an answer is running show a button <b>Stop</b>. It aborts the request through the <code>signal</code> and keeps the text, without an error message. Leaving the page aborts it as well.</p>`,
      tests: `
const many = Array.from({ length: 200 }, (_, i) => '{"text":"' + i + ' "}\\n');
test("Stop aborts and keeps the text", async () => {
  start({ delay: 15, chunks: many });
  expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
  await askFor();
  await waitFor(() => expect(answer()).toMatch(/^0 1 /));
  await user.click(screen.getByRole("button", { name: "Stop" }));
  await idle();
  const text = answer();
  await act(() => sleep(80));
  expect(answer()).toBe(text);
  expect(server.aborted).toBe(1);
  expect(screen.queryByText("The answer was cut off")).toBeNull();
  expect(screen.queryByText("Could not get an answer")).toBeNull();
});
test("leaving aborts", async () => {
  const { unmount } = start({ delay: 15, chunks: many });
  await askFor();
  await waitFor(() => expect(answer()).toMatch(/^0 /));
  unmount();
  await sleep(80);
  expect(server.aborted).toBe(1);
});`,
    },
  ],
  solutions: [
    {
      label: "a generator that reads lines",
      files: {
        "readLines.js": `/** Turns a stream of bytes into an async sequence of lines, wherever the bytes were cut. */
export async function* readLines(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }); // keeps half a letter for the next chunk
    const lines = buffer.split("\\n");
    buffer = lines.pop(); // may be incomplete
    yield* lines;
  }
  if (buffer) yield buffer;
}

/** The parsed object, or null if the line is not valid. */
export function parseLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}
`,
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { ask } from "./api";
import { parseLine, readLines } from "./readLines";

const MESSAGES = { failed: "Could not get an answer", cut: "The answer was cut off" };

export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("idle"); // idle | running | failed | cut
  const controller = useRef(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!question.trim()) return;
    const { signal } = (controller.current = new AbortController());
    setAnswer("");
    setStatus("running");

    let started = false;
    let complete = false;
    try {
      const response = await ask(question.trim(), { signal });
      if (!response.ok) throw new Error(\`Status \${response.status}\`);
      started = true;
      for await (const line of readLines(response.body)) {
        if (signal.aborted) break;
        const message = parseLine(line);
        if (typeof message?.text === "string") setAnswer((text) => text + message.text);
        if (message?.done) complete = true;
      }
      setStatus(complete || signal.aborted ? "idle" : "cut");
    } catch {
      setStatus(signal.aborted ? "idle" : started ? "cut" : "failed");
    }
  }

  const running = status === "running";
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2"
        />
        <button disabled={running} className="rounded-lg bg-blue-600 px-4 text-white disabled:opacity-50">
          Ask
        </button>
        {running && (
          <button type="button" onClick={() => controller.current.abort()} className="rounded-lg border px-4">
            Stop
          </button>
        )}
      </form>
      <p data-testid="answer" aria-live="polite" aria-busy={running} className="whitespace-pre-wrap">
        {answer}
      </p>
      {MESSAGES[status] && <p role="alert">{MESSAGES[status]}</p>}
    </main>
  );
}
`,
      },
      note: `The text is shown as plain text. If the model writes Markdown, use a renderer that escapes HTML: an answer can contain whatever a user or a web page put into it.`,
    },
  ],
  traps: [
    {
      label: "every chunk is taken for whole lines",
      files: {
        "App.jsx": `import { useState } from "react";
import { ask } from "./api";
export default function App() {
  const [q, setQ] = useState(""), [a, setA] = useState(""), [s, setS] = useState("");
  const go = async () => {
    setA(""); setS("run");
    let started = false, ok = false;
    try {
      const r = await ask(q); if (!r.ok) throw 1; started = true;
      const rd = r.body.getReader();
      for (;;) { const { value, done } = await rd.read(); if (done) break; for (const l of new TextDecoder().decode(value).split("\\n")) { try { const m = JSON.parse(l); if (m.text) setA((x) => x + m.text); if (m.done) ok = true; } catch {} } }
      setS(ok ? "" : "The answer was cut off");
    } catch { setS(started ? "The answer was cut off" : "Could not get an answer"); }
  };
  return (<><input aria-label="Question" value={q} onChange={(e) => setQ(e.target.value)} /><button disabled={s === "run"} onClick={go}>Ask</button><p data-testid="answer">{a}</p>{s !== "run" && <p>{s}</p>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> knowing that chunks are not lines. The code that treats them as the same works on localhost and fails on a real network. The report also mentions tests: <code>readLines</code> can be tested with a stream of single bytes.`,
};
