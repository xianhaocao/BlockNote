import { BlockNoteSchema, createCodeBlockSpec } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote, useBlockNoteContext } from "@blocknote/react";
import { useState, useEffect, useRef } from "react";
// This packages some of the most used languages in on-demand bundle
import { codeBlockOptions } from "@blocknote/code-block";

export default function App() {
  // State to control the theme
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const editorRef = useRef<any>(null);
  
  // Toggle theme function
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === "light" ? "dark" : "light");
  };
  
  // Update the document's data-color-scheme attribute when theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-color-scheme', theme);
    
    // Trigger a custom event to notify code blocks about the theme change
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('code-theme-change', { 
        detail: { theme } 
      }));
    }
  }, [theme]);

  // Creates a new editor instance.
  const editor = useCreateBlockNote({
    schema: BlockNoteSchema.create().extend({
      blockSpecs: {
        codeBlock: createCodeBlockSpec(codeBlockOptions),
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
            text: "const x = 3 * 4;\n\n// This code block will automatically switch themes\n// based on the editor theme (light/dark)\nfunction example() {\n  return 'Hello, world!';\n}",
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
            text: 'Code Block with Dynamic Theme Switching',
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "The code block syntax highlighting will automatically switch between light and dark themes based on the editor's theme. Click the button below to toggle the theme:",
            styles: {},
          },
        ],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "",
            styles: {},
          },
        ],
      },
      {
        type: "codeBlock",
        props: {
          language: "javascript",
        },
        content: [
          {
            type: "text",
            text: "// JavaScript example with syntax highlighting\nfunction calculateSum(numbers) {\n  return numbers.reduce((sum, num) => sum + num, 0);\n}\n\nconst result = calculateSum([1, 2, 3, 4, 5]);\nconsole.log(`The sum is: ${result}`);",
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
          language: "python",
        },
        content: [
          {
            type: "text",
            text: "# Python example with syntax highlighting\ndef fibonacci(n):\n    \"\"\"Return the nth Fibonacci number.\"\"\"\n    if n <= 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n-1) + fibonacci(n-2)\n\n# Print the first 10 Fibonacci numbers\nfor i in range(10):\n    print(f\"F({i}) = {fibonacci(i)}\")",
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
          language: "css",
        },
        content: [
          {
            type: "text",
            text: "/* CSS example with syntax highlighting */\n.code-block {\n  background-color: #f5f5f5;\n  border-radius: 4px;\n  padding: 16px;\n  font-family: 'Monaco', 'Menlo', monospace;\n  font-size: 14px;\n  line-height: 1.5;\n  overflow-x: auto;\n}\n\n.code-block.dark {\n  background-color: #2d2d2d;\n  color: #f8f8f2;\n}",
            styles: {},
          },
        ],
      },
    ],
  });

  // Store editor reference
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // Renders the editor instance using a React component.
  return (
    <div>
      <div style={{ padding: "10px", marginBottom: "10px", borderBottom: "1px solid #eee" }}>
        <button 
          onClick={toggleTheme}
          style={{
            padding: "8px 16px",
            borderRadius: "4px",
            border: "none",
            backgroundColor: theme === "light" ? "#f0f0f0" : "#333",
            color: theme === "light" ? "#333" : "#f0f0f0",
            cursor: "pointer"
          }}
        >
          Switch to {theme === "light" ? "Dark" : "Light"} Theme
        </button>
      </div>
      <BlockNoteView editor={editor} theme={theme} />
    </div>
  );
}
