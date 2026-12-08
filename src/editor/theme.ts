import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as T } from "@lezer/highlight";

/** Editor chrome. Colours come from the app's CSS variables, so it follows the light / dark theme automatically. */
export const editorTheme = EditorView.theme({
  "&": { backgroundColor: "var(--code-bg)", color: "var(--text)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
  ".cm-gutters": { backgroundColor: "var(--code-bg)", color: "var(--faint)", borderRight: "1px solid var(--border)" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--accent) 6%, transparent)" },
  ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": { background: "var(--accent-soft) !important" },
  "&.cm-focused .cm-selectionBackground": { background: "color-mix(in srgb, var(--accent) 28%, transparent) !important" },
  ".cm-matchingBracket": { backgroundColor: "var(--accent-soft) !important", outline: "1px solid var(--accent-line)" },
  ".cm-tooltip": {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border-strong)",
    color: "var(--text)",
    borderRadius: "8px",
    overflow: "hidden",
  },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--accent)", color: "var(--on-accent)" },
  ".cm-panels": { backgroundColor: "var(--surface)", color: "var(--text)" },
  ".cm-foldPlaceholder": { backgroundColor: "var(--surface-3)", border: "0", color: "var(--muted)" },
});

export const highlighting = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [T.keyword, T.controlKeyword, T.moduleKeyword, T.operatorKeyword, T.definitionKeyword, T.modifier], color: "var(--tok-kw)" },
    { tag: [T.function(T.variableName), T.function(T.propertyName)], color: "var(--tok-fn)" },
    { tag: [T.string, T.special(T.string), T.regexp], color: "var(--tok-str)" },
    { tag: [T.number, T.bool, T.null, T.atom], color: "var(--tok-num)" },
    { tag: [T.tagName, T.angleBracket], color: "var(--tok-tag)" },
    { tag: [T.attributeName], color: "var(--tok-attr)" },
    { tag: [T.typeName, T.className, T.namespace], color: "var(--tok-type)" },
    { tag: [T.comment, T.lineComment, T.blockComment], color: "var(--tok-cmt)", fontStyle: "italic" },
    { tag: [T.variableName, T.propertyName], color: "var(--text)" },
    { tag: [T.operator, T.punctuation, T.brace, T.bracket, T.paren], color: "var(--muted)" },
  ]),
);

/** JSX always; TypeScript syntax for .ts / .tsx files. */
export const languageFor = (filename: string) => javascript({ jsx: true, typescript: /\.tsx?$/.test(filename) });
