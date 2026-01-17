import type { HighlighterGeneric } from "@shikijs/types";
import { Parser, createHighlightPlugin } from "prosemirror-highlight";
import { createParser } from "prosemirror-highlight/shiki";
import { Plugin } from "prosemirror-state";
import { CodeBlockOptions, getLanguageId } from "./block.js";

export const shikiParserSymbol = Symbol.for("blocknote.shikiParser");
export const shikiHighlighterPromiseSymbol = Symbol.for(
  "blocknote.shikiHighlighterPromise",
);

export function lazyShikiPlugin(options: CodeBlockOptions) {
  const globalThisForShiki = globalThis as {
    [shikiHighlighterPromiseSymbol]?: Promise<HighlighterGeneric<any, any>>;
    [shikiParserSymbol]?: Parser;
  };

  let highlighter: HighlighterGeneric<any, any> | undefined;
let parser: Parser | undefined;
let hasWarned = false;

// Get current color scheme from DOM
const getColorScheme = (): string => {
  const container = document.querySelector('[data-color-scheme]') as HTMLElement;
  return container?.getAttribute('data-color-scheme') || 'light';
};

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
  const colorScheme = getColorScheme();
  const theme = colorScheme === 'dark' ? 'github-dark' : 'github-light';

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

  // Create a new parser if it doesn't exist or if theme changed
  if (!parser || (parser as any)._currentTheme !== theme) {
    parser = createParser(highlighter as any, { theme });
    globalThisForShiki[shikiParserSymbol] = parser;
    (parser as any)._currentTheme = theme;
  }

  return parser(parserOptions);
  };

  const highlightPlugin = createHighlightPlugin({
    parser: lazyParser,
    languageExtractor: (node) => node.attrs.language,
    nodeTypes: ["codeBlock"],
  });

  // Plugin to observe color scheme changes and re-parse code blocks
  const colorSchemePlugin = new Plugin({
    view: () => {
      let currentColorScheme: string | null = null;
      
      return {
        update: (view) => {
          // Check for color scheme change
          const container = view.dom.closest('[data-color-scheme]') as HTMLElement;
          const colorScheme = container?.getAttribute('data-color-scheme');
          
          if (colorScheme && colorScheme !== currentColorScheme) {
            currentColorScheme = colorScheme;
            
            // Trigger re-render of all code blocks
            view.dispatch(view.state.tr.setMeta("highlight", { force: true }));
          }
        }
      };
    }
  });

  return [highlightPlugin, colorSchemePlugin];
}
