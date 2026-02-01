import { BlockNoteSchema, createCodeBlockSpec } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { createHighlighter } from "./shiki.bundle";
import { useState } from "react";

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const editor = useCreateBlockNote({
    schema: BlockNoteSchema.create().extend({
      blockSpecs: {
        codeBlock: createCodeBlockSpec({
          indentLineWithTab: true,
          defaultLanguage: "typescript",
          supportedLanguages: {
            typescript: {
              name: "TypeScript",
              aliases: ["ts"],
            },
            javascript: {
              name: "JavaScript",
              aliases: ["js"],
            },
            vue: {
              name: "Vue",
            },
          },
          createHighlighter: () =>
            createHighlighter({
              themes: ["dark-plus", "light-plus"],
              langs: [],
            }),
          themes: {
            light: "light-plus",
            dark: "dark-plus",
          },
        }),
      },
    }),
    initialContent: [
      {
        type: "codeBlock",
        props: {
          language: "typescript",
        },
        content: [
          {
            type: "text",
            text: "const x = 3 * 4;",
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
      },
      {
        type: "heading",
        props: {
          textColor: "default",
          backgroundColor: "default",
          textAlignment: "left",
          level: 3,
        },
        content: [
          {
            type: "text",
            text: 'Click on "Typescript" above to see the different supported languages',
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
      },
    ],
  });

  // Renders the editor instance using a React component.
  return (
    <div data-color-scheme={theme} style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            cursor: "pointer",
            backgroundColor: theme === "light" ? "#333" : "#fff",
            color: theme === "light" ? "#fff" : "#333",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        >
          切换到{theme === "light" ? "暗色" : "亮色"}主题
        </button>
        <span style={{ marginLeft: "10px" }}>
          当前主题: {theme === "light" ? "亮色" : "暗色"}
        </span>
      </div>
      <BlockNoteView editor={editor} theme={theme} />
    </div>
  );
}
