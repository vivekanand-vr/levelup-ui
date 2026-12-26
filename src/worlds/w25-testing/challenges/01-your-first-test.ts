import type { Challenge } from "../../types";
import { grader } from "../shared";

const cart = (body: string) => `/** The total of a cart: price × quantity of every line, 10% off from $100. */
export function cartTotal(items) {
${body}
}
`;

export const challenge: Challenge = {
  id: "w25-01",
  title: "Your first test",
  difficulty: 1,
  prompt: `<p><code>cartTotal(items)</code> adds up a cart, where each item is <code>{ price, qty }</code>, and takes <b>10% off</b> when the sum is <b>$100 or more</b>. It is correct today. Write tests in <code>cartTotal.test.js</code> so that it stays that way.</p>
<p>Your tests must pass now, and at least one must fail if someone:</p>
<ul>
<li>forgets the quantity;</li>
<li>removes the discount;</li>
<li>gives the discount only <i>above</i> $100, not at exactly $100;</li>
<li>makes an empty cart anything but <code>0</code>.</li>
</ul>`,
  hint: [
    "Each test calls the function and checks the result: <code>expect(cartTotal([{ price: 10, qty: 3 }])).toBe(30);</code>",
    "To catch the \"exactly $100\" mistake you need a cart that adds up to exactly 100. Edges are where bugs live.",
  ],
  files: {
    "cartTotal.test.js": `import { expect, test } from "vitest";
import { cartTotal } from "./cartTotal";

test("adds up the prices", () => {
  expect(cartTotal([{ price: 10, qty: 1 }, { price: 5, qty: 1 }])).toBe(15);
});

// TODO: quantities, the discount, its edge, an empty cart
`,
    "cartTotal.js": cart(`  const sum = items.reduce((total, item) => total + item.price * item.qty, 0);
  return sum >= 100 ? sum * 0.9 : sum;`),
    "App.jsx": `import { cartTotal } from "./cartTotal";

const items = [{ price: 29, qty: 2 }, { price: 49, qty: 1 }];

export default function App() {
  return <p className="p-4">Total: <b>{"$" + cartTotal(items).toFixed(2)}</b></p>;
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("cartTotal.test.js")}
const broken = (body) => ({ "cartTotal.js": "export function cartTotal(items) {" + body + "}" });
test("your tests pass with the correct function", async () => passes(await suite()));
test("they notice a forgotten quantity", () =>
  catches(broken("const s = items.reduce((t, i) => t + i.price, 0); return s >= 100 ? s * 0.9 : s;"), "the quantity is ignored"));
test("they notice a missing discount", () =>
  catches(broken("return items.reduce((t, i) => t + i.price * i.qty, 0);"), "nobody gets the discount"));
test("they notice a wrong edge: exactly $100", () =>
  catches(broken("const s = items.reduce((t, i) => t + i.price * i.qty, 0); return s > 100 ? s * 0.9 : s;"), "a cart of exactly $100 gets no discount"));
test("they notice a wrong total for an empty cart", () =>
  catches(broken("if (!items.length) return null; const s = items.reduce((t, i) => t + i.price * i.qty, 0); return s >= 100 ? s * 0.9 : s;"), "an empty cart has the total null"));`,
  solutions: [
    {
      label: "one behaviour per test",
      files: {
        "cartTotal.test.js": `import { describe, expect, test } from "vitest";
import { cartTotal } from "./cartTotal";

describe("cartTotal", () => {
  test("multiplies each price by its quantity", () => {
    expect(cartTotal([{ price: 10, qty: 3 }, { price: 5, qty: 2 }])).toBe(40);
  });

  test("takes 10% off from $100", () => {
    expect(cartTotal([{ price: 200, qty: 1 }])).toBe(180);
    expect(cartTotal([{ price: 50, qty: 2 }])).toBe(90); // exactly 100
    expect(cartTotal([{ price: 99, qty: 1 }])).toBe(99);
  });

  test("is 0 for an empty cart", () => {
    expect(cartTotal([])).toBe(0);
  });
});
`,
      },
      note: "Test the edge itself and a value on each side of it. When a test fails, its name should already tell you what broke.",
    },
  ],
  traps: [
    {
      label: "a cart above $100 only",
      files: {
        "cartTotal.test.js": `import { expect, test } from "vitest";
import { cartTotal } from "./cartTotal";
test("total", () => {
  expect(cartTotal([{ price: 10, qty: 3 }])).toBe(30);
  expect(cartTotal([{ price: 200, qty: 1 }])).toBe(180);
  expect(cartTotal([])).toBe(0);
});
`,
      },
    },
  ],
};
