import {
  BlockNoteSchema,
  createCodeBlockSpec,
  refreshCodeBlockTheme,
} from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { useEffect, useState } from "react";
// Bundle created from `npx shiki-codegen --langs typescript,javascript,react --themes light-plus,dark-plus --engine javascript --precompiled ./shiki.bundle.ts`
import { createHighlighter } from "./shiki.bundle";

export default function App() {
  // State to track current theme
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Creates a new editor instance.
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
          // This creates a highlighter, it can be asynchronous to load it afterwards
          createHighlighter: () =>
            createHighlighter({
              themes: ["dark-plus", "light-plus"],
              langs: [],
            }),
          // Option 1: Use theme object for automatic switching based on data-theme
          theme: {
            light: "light-plus",
            dark: "dark-plus",
          },
          // Option 2: Use getTheme function for more control (uncomment to use)
          // getTheme: () => {
          //   const dataTheme = document.documentElement.getAttribute("data-theme");
          //   return dataTheme === "dark" ? "dark-plus" : "light-plus";
          // },
        }),
      },
    }),
    initialContent: [
      {
        type: "heading",
        props: {
          textColor: "default",
          backgroundColor: "default",
          textAlignment: "left",
          level: 2,
        },
        content: [
          {
            type: "text",
            text: "Code Block Theme Switching Demo",
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Click the button above to toggle between light and dark themes. The code block syntax highlighting will automatically switch themes.",
            styles: {},
          },
        ],
      },
      {
        type: "codeBlock",
        props: {
          language: "typescript",
        },
        content: [
          {
            type: "text",
            text: `// Example TypeScript code
interface User {
  id: number;
  name: string;
  email: string;
}

const getUser = async (id: number): Promise<User> => {
  const response = await fetch(\`/api/users/\${id}\`);
  return response.json();
};

// Usage
const user = await getUser(123);
console.log(user.name);`,
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
      },
      {
        type: "codeBlock",
        props: {
          language: "javascript",
        },
        content: [
          {
            type: "text",
            text: `// JavaScript example with syntax highlighting
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate first 10 Fibonacci numbers
const numbers = [];
for (let i = 0; i < 10; i++) {
  numbers.push(fibonacci(i));
}
console.log(numbers); // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`,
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
            text: 'Click on "TypeScript" or "JavaScript" above to see the different supported languages',
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
      },
    ],
  });

  // Toggle theme function
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Update data-theme attribute and refresh code block theme when theme changes
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }
    // Manually trigger code block theme refresh
    if (editor) {
      refreshCodeBlockTheme(editor);
    }
  }, [isDarkMode, editor]);

  // Renders the editor instance using a React component.
  return (
    <div style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={toggleTheme}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            cursor: "pointer",
            backgroundColor: isDarkMode ? "#333" : "#fff",
            color: isDarkMode ? "#fff" : "#333",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        >
          {isDarkMode ? "Switch to Light Theme" : "Switch to Dark Theme"}
        </button>
        <span style={{ marginLeft: "10px", color: "#666" }}>
          Current: {isDarkMode ? "Dark" : "Light"}
        </span>
      </div>
      <BlockNoteView editor={editor} />
    </div>
  );
}
