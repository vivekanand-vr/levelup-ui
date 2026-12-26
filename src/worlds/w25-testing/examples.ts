import type { Examples } from "../types";

const t = (code: string, file = "Cart.test.jsx") => ({ code, file, norun: true });

export const examples: Examples = {
  shape: t(`import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import Cart from "./Cart";

test("removes a line from the cart", async () => {
  // Arrange
  const user = userEvent.setup();
  render(<Cart initialItems={[{ id: 1, name: "Nova X1", price: 699 }]} />);

  // Act
  await user.click(screen.getByRole("button", { name: "Remove Nova X1" }));

  // Assert
  expect(screen.queryByText("Nova X1")).toBeNull();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});`),
  pure: t(`import { describe, expect, test } from "vitest";
import { shippingCost } from "./shipping";

describe("shippingCost", () => {
  test("is free from $50", () => {
    expect(shippingCost(50)).toBe(0);     // test the edge itself…
    expect(shippingCost(49.99)).toBe(5);  // …and just next to it
  });
});`, "shipping.test.js"),
  events: t(`const user = userEvent.setup();

await user.click(screen.getByRole("button", { name: "Save" }));
await user.type(screen.getByLabelText("Email"), "emma@example.com");
await user.clear(screen.getByLabelText("Email"));
await user.selectOptions(screen.getByLabelText("Sort by"), "price");
await user.keyboard("{Escape}");
await user.tab();`),
  behaviour: t(`// ✗ Knows how the component is built: breaks when the markup or a class changes
expect(container.querySelector(".card > span.price")).toHaveTextContent("$699.00");
expect(container.firstChild).toHaveClass("bg-red-50");

// ✓ Knows what the user sees
expect(screen.getByText("$699.00")).toBeInTheDocument();
expect(screen.getByRole("alert")).toHaveTextContent("Out of stock");`),
  mocks: t(`const onAdd = vi.fn();
render(<ProductCard product={product} onAdd={onAdd} />);
await user.click(screen.getByRole("button", { name: "Add to cart" }));
expect(onAdd).toHaveBeenCalledTimes(1);
expect(onAdd).toHaveBeenCalledWith(product.id);

// A pretend request that succeeds, and one that fails
const load = vi.fn().mockResolvedValue({ id: 7, name: "BassPro" });
const broken = vi.fn().mockRejectedValue(new Error("Network error"));`),
  async: t(`test("shows the product when it has loaded", async () => {
  const load = vi.fn().mockResolvedValue({ name: "BassPro Headphones" });
  render(<ProductPage id={7} load={load} />);

  expect(screen.getByText("Loading…")).toBeInTheDocument();                     // now
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();    // soon
  expect(screen.queryByText("Loading…")).toBeNull();
});`),
  hook: t(`import { act, renderHook } from "@testing-library/react";

test("counts up", () => {
  const { result } = renderHook(() => useCounter(5));
  expect(result.current.count).toBe(5);
  act(() => result.current.increment());
  expect(result.current.count).toBe(6);   // read result.current again: it was replaced
});`, "useCounter.test.jsx"),
};
