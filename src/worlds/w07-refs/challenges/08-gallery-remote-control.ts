import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-08",
  title: "Gallery remote control",
  difficulty: 3,
  prompt: `<p><code>Gallery</code> shows one product image at a time and the text <b>Image 1 of 4</b>. The parent wants two buttons, <b>Next image</b> and <b>Back to first</b>, that control the gallery through a ref: <code>galleryRef.current.next()</code> and <code>galleryRef.current.reset()</code>.</p>
<p>Use <code>useImperativeHandle</code> in <code>Gallery.jsx</code> so the ref exposes exactly those two functions (not the DOM node):</p>
<ul><li><code>next()</code> moves to the next image, wrapping from the last one back to the first.</li>
<li><code>reset()</code> goes back to the first image.</li></ul>
<p><code>App.jsx</code> is already done.</p>`,
  hint: [
    "Keep the current index in state inside <code>Gallery</code>.",
    "<code>useImperativeHandle(ref, () =&gt; ({ next, reset }), [])</code>, with <code>ref</code> taken from the props.",
    "Wrap around with <code>setIndex((i) =&gt; (i + 1) % images.length)</code>.",
  ],
  files: {
    "App.jsx": `import { useRef } from "react";
import Gallery from "./Gallery";

const images = ["Front view", "Side view", "Back view", "In the box"];

export default function App() {
  const galleryRef = useRef(null);

  return (
    <div className="space-y-3 p-6">
      <Gallery images={images} ref={galleryRef} />
      <div className="flex gap-2">
        <button onClick={() => galleryRef.current.next()} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
          Next image
        </button>
        <button onClick={() => galleryRef.current.reset()} className="rounded-lg border border-slate-300 px-3 py-1.5">
          Back to first
        </button>
      </div>
    </div>
  );
}
`,
    "Gallery.jsx": `export default function Gallery({ images }) {
  const index = 0;

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
  },
  tests: `
import Gallery from "./Gallery";
const imgs = ["A", "B", "C"];
test("the ref exposes next() and reset(), not a DOM node", () => {
  const ref = React.createRef();
  render(<Gallery images={imgs} ref={ref} />);
  expect(typeof ref.current.next).toBe("function");
  expect(typeof ref.current.reset).toBe("function");
  expect(ref.current.tagName).toBeUndefined();
});
test("Next image moves forward", async () => {
  render(<App />);
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next image" }));
  await user.click(screen.getByRole("button", { name: "Next image" }));
  expect(screen.getByText("Image 3 of 4")).toBeInTheDocument();
  expect(screen.getByText("Back view")).toBeInTheDocument();
});
test("next() wraps from the last image to the first", async () => {
  render(<App />);
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: "Next image" }));
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
});
test("Back to first resets", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Next image" }));
  await user.click(screen.getByRole("button", { name: "Back to first" }));
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
  expect(screen.getByText("Front view")).toBeInTheDocument();
});
test("calling the methods directly works too", () => {
  const ref = React.createRef();
  render(<Gallery images={imgs} ref={ref} />);
  act(() => ref.current.next());
  expect(screen.getByText("Image 2 of 3")).toBeInTheDocument();
  act(() => ref.current.reset());
  expect(screen.getByText("Image 1 of 3")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "Gallery.jsx": `import { useImperativeHandle, useState } from "react";

export default function Gallery({ images, ref }) {
  const [index, setIndex] = useState(0);

  useImperativeHandle(ref, () => ({
    next: () => setIndex((i) => (i + 1) % images.length),
    reset: () => setIndex(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
      },
      ts: {
        "Gallery.tsx": `import { useImperativeHandle, useState } from "react";
import type { Ref } from "react";

export type GalleryHandle = {
  next: () => void;
  reset: () => void;
};

type GalleryProps = {
  images: string[];
  ref?: Ref<GalleryHandle>;
};

export default function Gallery({ images, ref }: GalleryProps) {
  const [index, setIndex] = useState(0);

  useImperativeHandle(ref, () => ({
    next: () => setIndex((i) => (i + 1) % images.length),
    reset: () => setIndex(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
      },
      note: "The updater form <code>setIndex((i) =&gt; …)</code> always uses the latest index, so the exposed functions never go stale. In TypeScript, the parent writes <code>useRef&lt;GalleryHandle&gt;(null)</code>.",
    },
    {
      label: "lifting state up instead",
      files: {
        "App.jsx": `import { useState } from "react";
import Gallery from "./Gallery";

const images = ["Front view", "Side view", "Back view", "In the box"];

export default function App() {
  const [index, setIndex] = useState(0);

  return (
    <div className="space-y-3 p-6">
      <Gallery images={images} index={index} />
      <div className="flex gap-2">
        <button onClick={() => setIndex((i) => (i + 1) % images.length)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
          Next image
        </button>
        <button onClick={() => setIndex(0)} className="rounded-lg border border-slate-300 px-3 py-1.5">
          Back to first
        </button>
      </div>
    </div>
  );
}
`,
        "Gallery.jsx": `import { useImperativeHandle, useState } from "react";

export default function Gallery({ images, index: controlled, ref }) {
  const [own, setOwn] = useState(0);
  const index = controlled ?? own;

  useImperativeHandle(ref, () => ({
    next: () => setOwn((i) => (i + 1) % images.length),
    reset: () => setOwn(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
      },
      note: "Often the cleaner design is to skip the imperative API: the parent owns <code>index</code> and passes it down as a prop (a <i>controlled</i> component). This version supports both styles, which is how many UI libraries do it.",
    },
  ],
};
