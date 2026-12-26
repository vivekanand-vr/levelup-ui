import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-11",
  title: "Card from an image",
  difficulty: 1,
  companies: ["Microsoft", "Amazon"],
  prompt: `<p>The interviewer shows a picture and asks for the component. Open <b>Target</b>: that is the picture. Write <code>NewsCard</code> in <code>NewsCard.jsx</code> for any <code>story</code>.</p>
<ul>
<li>The card is an <code>&lt;article&gt;</code>. From top to bottom: a header with the <code>source</code> and the date in a <code>&lt;time dateTime={story.date}&gt;</code>, the title as a heading, the image, and a footer.</li>
<li>The image's alternative text is <code>story.imageAlt</code>. A story without an <code>image</code> has no <code>&lt;img&gt;</code> at all.</li>
<li>The footer shows <b>12 likes</b> (or <b>1 like</b>) and a link <b>Read more</b> to <code>story.url</code>.</li>
</ul>`,
  hint: [`Name the parts first: header, heading, image, footer. Use the matching HTML elements, then style.`],
  files: {
    "App.jsx": `import NewsCard from "./NewsCard";
import { STORIES } from "./stories";

export default function App() {
  return (
    <main className="mx-auto grid max-w-3xl gap-6 p-6 sm:grid-cols-2">
      {STORIES.map((story) => (
        <NewsCard key={story.id} story={story} />
      ))}
    </main>
  );
}
`,
    "NewsCard.jsx": `export default function NewsCard({ story }) {
  // TODO: rebuild the card you see in Target
  return <p>{story.title}</p>;
}
`,
    "stories.js": `const picture = (color) =>
  "data:image/svg+xml," +
  encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="\${color}"/><circle cx="120" cy="28" r="12" fill="white"/></svg>\`);

export const STORIES = [
  { id: 1, source: "City Desk", date: "2026-03-14", title: "The night market returns", image: picture("#0f766e"), imageAlt: "Moon over the market square", likes: 12, url: "#market" },
  { id: 2, source: "Science Daily", date: "2026-03-12", title: "A quieter electric train", image: picture("#4338ca"), imageAlt: "Moon over a railway line", likes: 1, url: "#train" },
];
`,
  },
  tests: `
import NewsCard from "./NewsCard";
const story = { id: 9, source: "Test Times", date: "2025-01-02", title: "Hello world", image: "data:,", imageAlt: "A globe", likes: 0, url: "#hello" };
test("shows every part of the story", () => {
  render(<NewsCard story={story} />);
  const card = within(screen.getByRole("article"));
  expect(card.getByText("Test Times")).toBeInTheDocument();
  expect(card.getByRole("heading", { name: "Hello world" })).toBeInTheDocument();
  expect(card.getByRole("img", { name: "A globe" })).toBeInTheDocument();
  expect(card.getByText("0 likes")).toBeInTheDocument();
  expect(card.getByRole("link", { name: /Read more/ })).toHaveAttribute("href", "#hello");
});
test("the date is machine-readable", () => {
  const { container } = render(<NewsCard story={story} />);
  expect(container.querySelector("time").getAttribute("datetime")).toBe("2025-01-02");
});
test("the parts come in the right order", () => {
  render(<NewsCard story={story} />);
  const parts = [screen.getByText("Test Times"), screen.getByRole("heading"), screen.getByRole("img"), screen.getByText("0 likes")];
  for (let i = 1; i < parts.length; i++) expect(!!(parts[i - 1].compareDocumentPosition(parts[i]) & 4)).toBe(true);
});
test("no image, no img element; one like is singular", () => {
  const { container } = render(<NewsCard story={{ ...story, image: undefined, likes: 1 }} />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("1 like")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "semantic HTML and Tailwind",
      files: {
        "NewsCard.jsx": `export default function NewsCard({ story }) {
  const { source, date, title, image, imageAlt, likes, url } = story;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between px-4 pt-4 text-sm text-slate-500">
        <span className="font-medium text-slate-700">{source}</span>
        <time dateTime={date}>
          {new Date(date).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
        </time>
      </header>
      <h2 className="px-4 pt-1 pb-3 text-lg font-bold">{title}</h2>
      {image && <img src={image} alt={imageAlt} className="aspect-video w-full object-cover" />}
      <footer className="mt-auto flex items-center justify-between px-4 py-3 text-sm">
        <span>
          {likes} {likes === 1 ? "like" : "likes"}
        </span>
        <a href={url} aria-label={\`Read more: \${title}\`} className="font-medium text-blue-700">
          Read more
        </a>
      </footer>
    </article>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> questions before code. Long titles? No image? How wide can it get? <code>aspect-video</code> with <code>object-cover</code> keeps the layout steady whatever the picture's size.`,
};
