import type { Examples } from "../types";

export const examples: Examples = {
  tree: {
    code: `app/
  layout.jsx             server   root layout: <StoreProvider>, header, <main>
  page.jsx               server   home
  products/
    page.jsx             server   catalogue, filtered by ?category=
    error.jsx            client   error screen for the catalogue
    [id]/
      page.jsx           server   product page (generateMetadata, notFound)
      loading.jsx        server   skeleton
      not-found.jsx      server   unknown product
  cart/
    page.jsx             server   frames the cart view and the checkout form
    actions.js           server   "use server": checkout()
  orders/[id]/page.jsx   server   confirmation
components/
  ui/                    shadcn   button, card, badge, input, label
  ProductCard.jsx        server
  SiteHeader.jsx         server
  AddToCart.jsx          client   island: dispatches to the store
  CartLink.jsx           client   island: shows the count
  CartView.jsx           client   the cart lines
  CheckoutForm.jsx       client   useActionState + a Server Action
  StoreProvider.jsx      client   <Provider store={…}>
  ThemeToggle.jsx        client
lib/
  utils.js               cn()
  cartSlice.js           the cart slice (Redux Toolkit)
  store.js               makeStore()`,
    norun: true,
  },
  boundary: {
    code: `// Server Component: loads data, renders markup, passes PLAIN DATA to the island
export default async function ProductPage({ params }) {
  const product = await fetchProduct((await params).id);
  return <AddToCart id={product.id} name={product.name} price={product.price} stock={product.stock} />;
}

// Client Component: talks to the store in the browser
"use client";
export default function AddToCart({ id, name, price, stock }) {
  const dispatch = useDispatch();
  return <Button onClick={() => dispatch(itemAdded({ id, name, price, stock }))}>Add to cart</Button>;
}`,
    norun: true,
  },
  hydration: {
    code: `// ✗ Reading localStorage while rendering: the server has none, so the HTML and the first browser render differ
const [theme, setTheme] = useState(localStorage.getItem("theme") ?? "light");

// ✓ The first render is the same everywhere; the saved value is applied after mounting
const [theme, setTheme] = useState("light");
useEffect(() => {
  setTheme(localStorage.getItem("theme") === "dark" ? "dark" : "light");
}, []);`,
    norun: true,
  },
};
