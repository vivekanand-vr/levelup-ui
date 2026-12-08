import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-05",
  title: "Count hovers quietly",
  difficulty: 2,
  prompt: `<p>Analytics wants to know how many times a customer hovered over a product tile before buying. <code>ProductTile</code> (in the starter) counts mouse-enters on its <code>&lt;article&gt;</code> and passes the count to <code>onBuy(count)</code> when <b>Buy</b> is clicked.</p>
<p>It works, but it stores the count in <b>state</b>, so every hover re-renders the tile even though the count is never shown. Change it so hovering <b>doesn't re-render</b> the tile, while <code>onBuy</code> still receives the correct count.</p>
<p>Keep the <code>onRender?.()</code> line at the top: the tests use it to count renders.</p>`,
  hint: [
    "A value that is remembered but never displayed is what <code>useRef</code> is for.",
    "<code>hoversRef.current += 1</code> in the handler, and <code>onBuy(hoversRef.current)</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function ProductTile({ name, onBuy, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const [hovers, setHovers] = useState(0);

  return (
    <article
      onMouseEnter={() => setHovers(hovers + 1)}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hovers)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
  },
  tests: `
test("onBuy receives the number of hovers", () => {
  const onBuy = fn();
  render(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));
  expect(onBuy).toHaveBeenCalledWith(3);
});
test("hovering does not re-render the tile", () => {
  const onRender = fn();
  render(<mod.ProductTile name="AirBuds Wireless" onBuy={fn()} onRender={onRender} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  expect(onRender).toHaveBeenCalledTimes(1);
});
test("the count survives a re-render caused by the parent", () => {
  const onBuy = fn();
  const { rerender } = render(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  rerender(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  fireEvent.mouseEnter(screen.getByRole("article"));
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));
  expect(onBuy).toHaveBeenLastCalledWith(3);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export function ProductTile({ name, onBuy, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const hoversRef = useRef(0);

  return (
    <article
      onMouseEnter={() => { hoversRef.current += 1; }}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hoversRef.current)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useRef } from "react";

type ProductTileProps = {
  name: string;
  onBuy: (hovers: number) => void;
  onRender?: () => void;
};

export function ProductTile({ name, onBuy, onRender }: ProductTileProps) {
  onRender?.(); // keep this line: the tests count renders with it
  const hoversRef = useRef(0);

  return (
    <article
      onMouseEnter={() => { hoversRef.current += 1; }}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hoversRef.current)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
      },
      note: "Mutating <code>hoversRef.current</code> doesn't tell React anything, so no re-render happens, and the value is still there on the next render. <code>useRef(0)</code> infers the type <code>number</code>.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function ProductTile({ name, onBuy, onRender }) {
  onRender?.();
  let hovers = 0;
  return (
    <article onMouseEnter={() => { hovers += 1; }}>
      <h3>{name}</h3>
      <button onClick={() => onBuy(hovers)}>Buy</button>
    </article>
  );
}
export default function App() {
  return <ProductTile name="AirBuds Wireless" onBuy={() => {}} />;
}
`,
      },
    },
  ],
  explain:
    "A plain <code>let hovers = 0</code> looks like it works until the tile re-renders for any other reason (a parent update, new props): the function runs again and the count starts over at 0. That's what the third test checks.",
};
