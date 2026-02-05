import type { HighlighterGeneric } from "@shikijs/types";
import { Parser, createHighlightPlugin } from "prosemirror-highlight";
import { createParser } from "prosemirror-highlight/shiki";
import { Plugin, PluginKey } from "prosemirror-state";
import { CodeBlockOptions, getLanguageId } from "./block.js";

export const shikiParserSymbol = Symbol.for("blocknote.shikiParser");
export const shikiHighlighterPromiseSymbol = Symbol.for(
  "blocknote.shikiHighlighterPromise",
);

// Plugin key for theme change plugin
const themeChangePluginKey = new PluginKey("shiki-theme-change");

/**
 * Gets the current theme based on the provided options.
 * Checks for getTheme function first, then theme object with light/dark,
 * then falls back to a default theme.
 */
function getCurrentTheme(
  options: CodeBlockOptions,
): string | undefined {
  // If getTheme function is provided, use it
  if (options.getTheme) {
    return options.getTheme();
  }

  // If theme is a string, use it directly
  if (typeof options.theme === "string") {
    return options.theme;
  }

  // If theme is an object with light/dark, detect the current theme
  if (options.theme && typeof options.theme === "object") {
    // Check for data-theme attribute on documentElement
    const dataTheme = document.documentElement.getAttribute("data-theme");
    if (dataTheme === "dark") {
      return options.theme.dark;
    }

    // Check for class-based dark mode
    if (document.documentElement.classList.contains("dark")) {
      return options.theme.dark;
    }

    // Check for media query preference
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return options.theme.dark;
    }

    // Default to light theme
    return options.theme.light;
  }

  // No theme specified
  return undefined;
}

/**
 * Creates a plugin that listens for theme changes and forces re-highlighting
 */
function createThemeChangePlugin(options: CodeBlockOptions): Plugin {
  let lastTheme = getCurrentTheme(options);

  return new Plugin({
    key: themeChangePluginKey,
    view() {
      return {
        update: (view) => {
          const currentTheme = getCurrentTheme(options);

          // If theme changed, dispatch a transaction to force re-highlighting
          if (currentTheme !== lastTheme) {
            lastTheme = currentTheme;
            const tr = view.state.tr;
            // Use prosemirror-highlight's refresh meta to force re-highlighting
            tr.setMeta("prosemirror-highlight-refresh", true);
            view.dispatch(tr);
          }
        },
      };
    },
  });
}

export function lazyShikiPlugin(options: CodeBlockOptions) {
  const globalThisForShiki = globalThis as {
    [shikiHighlighterPromiseSymbol]?: Promise<HighlighterGeneric<any, any>>;
    [shikiParserSymbol]?: Parser;
  };

  let highlighter: HighlighterGeneric<any, any> | undefined;
  let parser: Parser | undefined;
  let hasWarned = false;

  const lazyParser: Parser = (parserOptions) => {
    if (!options.createHighlighter) {
      if (process.env.NODE_ENV === "development" && !hasWarned) {
        // eslint-disable-next-line no-console
        console.log(
          "For syntax highlighting of code blocks, you must provide a `createCodeBlockSpec({ createHighlighter: () => ... })` function",
        );
        hasWarned = true;
      }
      return [];
    }
    if (!highlighter) {
      globalThisForShiki[shikiHighlighterPromiseSymbol] =
        globalThisForShiki[shikiHighlighterPromiseSymbol] ||
        options.createHighlighter();

      return globalThisForShiki[shikiHighlighterPromiseSymbol].then(
        (createdHighlighter) => {
          highlighter = createdHighlighter;
        },
      );
    }
    const language = getLanguageId(options, parserOptions.language!);

    if (
      !language ||
      language === "text" ||
      language === "none" ||
      language === "plaintext" ||
      language === "txt"
    ) {
      return [];
    }

    if (!highlighter.getLoadedLanguages().includes(language)) {
      return highlighter.loadLanguage(language);
    }

    // Get the current theme
    const currentTheme = getCurrentTheme(options);

    // Create shiki parser options with theme if specified
    const shikiOptions = currentTheme ? { theme: currentTheme } : undefined;

    // Always create a new parser when using dynamic themes to ensure theme changes are applied
    if (options.getTheme || typeof options.theme === "object") {
      // Create a new parser with current theme
      const dynamicParser = createParser(highlighter as any, shikiOptions);
      return dynamicParser(parserOptions);
    }

    // For static themes, use cached parser
    if (!parser) {
      parser =
        globalThisForShiki[shikiParserSymbol] ||
        createParser(highlighter as any, shikiOptions);
      globalThisForShiki[shikiParserSymbol] = parser;
    }

    return parser(parserOptions);
  };

  const highlightPlugin = createHighlightPlugin({
    parser: lazyParser,
    languageExtractor: (node) => node.attrs.language,
    nodeTypes: ["codeBlock"],
  });

  // If using dynamic themes, also add the theme change plugin
  if (options.getTheme || typeof options.theme === "object") {
    const themeChangePlugin = createThemeChangePlugin(options);

    // Return a combined plugin that includes both
    return [
      highlightPlugin,
      themeChangePlugin,
    ] as unknown as Plugin;
  }

  return highlightPlugin;
}

/**
 * Utility function to manually trigger theme refresh
 * Call this when you change the theme programmatically
 */
export function refreshCodeBlockTheme(editor: {
  _tiptapEditor: { view: { dispatch: (tr: any) => void; state: any } };
}): void {
  const view = editor._tiptapEditor.view;
  const tr = view.state.tr;
  // Use prosemirror-highlight's refresh meta to force re-highlighting
  tr.setMeta("prosemirror-highlight-refresh", true);
  view.dispatch(tr);
}
