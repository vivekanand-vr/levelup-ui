declare module "*.mdx" {
  import type { FunctionComponent } from "react";
  import type { MDXComponents } from "mdx/types";

  /** A lesson written in MDX: render it with the lesson components, `<Lesson components={lessonComponents} />`. */
  const Lesson: FunctionComponent<{ components?: MDXComponents }>;
  export default Lesson;
}
