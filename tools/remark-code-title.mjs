/**
 * Remark plugin: text after the language of a fenced code block becomes its title.
 *
 *     ```jsx app/page.jsx
 *
 * It ends up as `data-title` on the <code> element, where the handbook's code block reads it.
 */
export default function remarkCodeTitle() {
  const visit = (node) => {
    if (node.type === "code" && node.meta) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, "data-title": node.meta } };
    node.children?.forEach(visit);
  };
  return visit;
}
