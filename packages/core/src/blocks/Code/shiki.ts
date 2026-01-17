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
  // Get color scheme from editor container
  const container = document.querySelector('[data-color-scheme]') as HTMLElement;
  const colorScheme = container?.getAttribute('data-color-scheme') || 'light';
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
    view: (view) => {
      let currentColorScheme: string | null = null;
      let observer: MutationObserver | null = null;
      
      const container = view.dom.closest('[data-color-scheme]') as HTMLElement;
      
      if (container) {
        observer = new MutationObserver((mutations) => {
          for (const mutation of mutations) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'data-color-scheme') {
              const newColorScheme = container.getAttribute('data-color-scheme');
              
              if (newColorScheme && newColorScheme !== currentColorScheme) {
                currentColorScheme = newColorScheme;
                
                // Clear the parser to force it to be recreated with the new theme
                parser = undefined;
                
                // Also clear the global parser cache
                if (globalThisForShiki) {
                  delete globalThisForShiki[shikiParserSymbol];
                }
                
                // Force re-highlighting by re-setting the highlight plugin's state
                // We need to invalidate the cached decorations
                const highlightState = view.state.plugins.find(p => p.spec?.props?.decorations)?.getState(view.state);
                if (highlightState && typeof highlightState.invalidate === 'function') {
                  highlightState.invalidate();
                }
                
                // Trigger a re-render by dispatching a transaction
                view.dispatch(view.state.tr);
              }
            }
          }
        });
        
        observer.observe(container, {
          attributes: true,
          attributeFilter: ['data-color-scheme']
        });
      }
      
      return {
        destroy: () => {
          observer?.disconnect();
        }
      };
    }
  });

  return [highlightPlugin, colorSchemePlugin];
}
