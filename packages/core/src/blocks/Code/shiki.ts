import type { HighlighterGeneric } from "@shikijs/types";
import { Parser, createHighlightPlugin } from "prosemirror-highlight";
import { createParser } from "prosemirror-highlight/shiki";
import { CodeBlockOptions, getLanguageId } from "./block.js";

export const shikiParserSymbol = Symbol.for("blocknote.shikiParser");
export const shikiHighlighterPromiseSymbol = Symbol.for(
  "blocknote.shikiHighlighterPromise",
);

export function lazyShikiPlugin(options: CodeBlockOptions) {
  const globalThisForShiki = globalThis as {
    [shikiHighlighterPromiseSymbol]?: Promise<HighlighterGeneric<any, any>>;
    [shikiParserSymbol]?: Parser;
    [shikiThemeSymbol]?: string;
  };

  const shikiThemeSymbol = Symbol.for("blocknote.shikiTheme");
  
  let highlighter: HighlighterGeneric<any, any> | undefined;
  let parser: Parser | undefined;
  let hasWarned = false;
  let currentTheme: string | undefined;
  let editorInstance: any = null;
  
  // Function to update the theme based on editor's color scheme
  const updateTheme = (colorScheme: "light" | "dark") => {
    if (!highlighter) return;
    
    const newTheme = colorScheme === "dark" ? "github-dark" : "github-light";
    if (currentTheme === newTheme) return;
    
    currentTheme = newTheme;
    globalThisForShiki[shikiThemeSymbol] = newTheme;
    
    // Update the highlighter's theme if setTheme function is available
    if (highlighter && typeof (highlighter as any).setTheme === 'function') {
      (highlighter as any).setTheme(newTheme);
    }
    
    // Update all code blocks with the new theme
    const codeBlocks = document.querySelectorAll('pre[data-theme]');
    codeBlocks.forEach((block) => {
      block.setAttribute('data-theme', colorScheme);
      
      // Force re-rendering by adding and removing a class
      block.classList.add('code-theme-updating');
      setTimeout(() => {
        block.classList.remove('code-theme-updating');
      }, 10);
    });
    
    // Trigger a re-render of all code blocks by dispatching a custom event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('code-theme-change', { 
        detail: { theme: colorScheme } 
      }));
    }
  };
  
  // Listen for theme changes
  if (typeof window !== 'undefined') {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-color-scheme') {
          const target = mutation.target as HTMLElement;
          const colorScheme = target.getAttribute('data-color-scheme') as "light" | "dark";
          if (colorScheme) {
            updateTheme(colorScheme);
          }
        }
      });
    });
    
    // Observe the document for theme changes
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-color-scheme']
    });
    
    // Also observe any BlockNote containers
    setTimeout(() => {
      const containers = document.querySelectorAll('.bn-container');
      containers.forEach((container) => {
        observer.observe(container, {
          attributes: true,
          attributeFilter: ['data-color-scheme']
        });
      });
    }, 100);
  }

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
          
          // Set initial theme based on current color scheme
          if (typeof window !== 'undefined') {
            const colorScheme = document.documentElement.getAttribute('data-color-scheme') || 
                               document.querySelector('.bn-container')?.getAttribute('data-color-scheme') ||
                               (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            updateTheme(colorScheme as "light" | "dark");
          }
        },
      );
    }
    
    // Get the current theme
    const theme = globalThisForShiki[shikiThemeSymbol] || 
                 (typeof window !== 'undefined' && 
                  document.documentElement.getAttribute('data-color-scheme') === 'dark' ? 'github-dark' : 'github-light');
    
    // Update the parser options with the current theme
    parserOptions.theme = theme;
    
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
      return highlighter.loadLanguage(language).then(() => {
        if (!parser) {
          parser =
            globalThisForShiki[shikiParserSymbol] ||
            createParser(highlighter as any);
          globalThisForShiki[shikiParserSymbol] = parser;
        }
        return parser(parserOptions);
      });
    }

    if (!parser) {
      parser =
        globalThisForShiki[shikiParserSymbol] ||
        createParser(highlighter as any);
      globalThisForShiki[shikiParserSymbol] = parser;
    }

    return parser(parserOptions);
  };

  return createHighlightPlugin({
    parser: lazyParser,
    languageExtractor: (node) => node.attrs.language,
    nodeTypes: ["codeBlock"],
  });
}
