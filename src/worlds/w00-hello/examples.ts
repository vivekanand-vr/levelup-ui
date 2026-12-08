import type { Examples } from "../types";

export const examples: Examples = {
  first: `export default function App() {
  return (
    <h1 className="p-6 text-3xl font-bold text-blue-600">
      Welcome to ShopVerse
    </h1>
  );
}`,
  braces: `const product = { name: "AirBuds Wireless", price: 99, stock: 130 };
const discount = 0.1;

export default function App() {
  return (
    <div className="p-6 space-y-1">
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p>Price: \${product.price}</p>
      <p>With 10% off: \${(product.price * (1 - discount)).toFixed(2)}</p>
      <p style={{ color: product.stock > 0 ? "green" : "red" }}>
        {product.stock} in stock
      </p>
      {/* This is a JSX comment */}
    </div>
  );
}`,
  fragment: `export default function App() {
  return (
    <>
      <h1 className="text-2xl font-bold px-6 pt-6">Today's deals</h1>
      <p className="px-6 text-slate-500">New offers every morning.</p>
    </>
  );
}`,
  imports: {
    norun: true,
    code: `// Header.jsx
export default function Header() {
  return <header>ShopVerse</header>;
}

// Price.jsx
export function Price({ value }) {
  return <span>\${value}</span>;
}

// App.jsx
import Header from "./Header";
import { Price } from "./Price";

export default function App() {
  return (
    <>
      <Header />
      <Price value={99} />
    </>
  );
}`,
  },
};
