import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-06",
  title: "An error boundary with retry",
  difficulty: 3,
  prompt: `<p>Finish the exported class component <code>ErrorBoundary</code>:</p>
<ul>
<li>With no error, it renders its <code>children</code>.</li>
<li>When a child throws while rendering, it renders <code>&lt;div role="alert"&gt;</code> containing <b>Something went wrong: </b> followed by the error's <code>message</code>, and a button <b>Try again</b>.</li>
<li><b>Try again</b> clears the error so the children render again.</li>
<li>If an <code>onError</code> prop is passed, call it with the error (use <code>componentDidCatch</code>).</li>
</ul>
<p><code>App</code> wraps a broken <code>PriceTag</code> so the rest of the page keeps working.</p>`,
  hint: [
    "<code>static getDerivedStateFromError(error) { return { error }; }</code>",
    "<code>componentDidCatch(error) { this.props.onError?.(error); }</code>",
    "Try again: <code>onClick={() =&gt; this.setState({ error: null })}</code>",
  ],
  files: {
    "App.jsx": `import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { error: null };

  render() {
    return this.props.children;
  }
}

function PriceTag({ price }) {
  return <p>\${price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
  },
  tests: `
let shouldThrow = true;
function Flaky() {
  if (shouldThrow) throw new Error("Price service down");
  return <p>Fine now</p>;
}
test("renders the children when nothing throws", () => {
  render(<mod.ErrorBoundary><p>All good</p></mod.ErrorBoundary>);
  expect(screen.getByText("All good")).toBeInTheDocument();
});
test("shows the fallback with the error message", () => {
  shouldThrow = true;
  render(<mod.ErrorBoundary><Flaky /></mod.ErrorBoundary>);
  expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong: Price service down");
});
test("calls onError with the error", () => {
  shouldThrow = true;
  const onError = fn();
  render(<mod.ErrorBoundary onError={onError}><Flaky /></mod.ErrorBoundary>);
  expect(onError).toHaveBeenCalled();
  expect(onError.mock.calls[0][0].message).toBe("Price service down");
});
test("Try again renders the children again", async () => {
  shouldThrow = true;
  render(<mod.ErrorBoundary><Flaky /></mod.ErrorBoundary>);
  shouldThrow = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("Fine now")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});
test("App keeps the rest of the page working", () => {
  render(<App />);
  expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  expect(screen.getByText("Free shipping over $50.")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>Something went wrong: {this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PriceTag({ price }) {
  return <p>\${price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary onError={(e) => console.log("Logged:", e.message)}>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { Component, type ErrorInfo } from "react";

type Props = { children: React.ReactNode; onError?: (error: Error, info: ErrorInfo) => void };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>Something went wrong: {this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PriceTag({ price }: { price: number | null }) {
  return <p>\${price!.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary onError={(e) => console.log("Logged:", e.message)}>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
      },
      note: "<code>getDerivedStateFromError</code> switches to the fallback during rendering; <code>componentDidCatch</code> runs afterwards for side effects such as logging. <code>Component&lt;Props, State&gt;</code> types the class in TypeScript.",
    },
  ],
  explain:
    "In production you would wrap each independent area (product details, reviews, recommendations) in its own boundary, so one failing widget doesn't take the whole page down. Remember that boundaries don't catch errors in event handlers or async code.",
};
