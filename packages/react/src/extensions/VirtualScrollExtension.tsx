import { Extension } from "@tiptap/core";
import { Plugin } from "prosemirror-state";
import { BlockNoteEditor } from "@blocknote/core";
import React, { useCallback, useEffect, useRef, useState } from "@blocknote/react";
import { mergeCSSClasses } from "@blocknote/core";

export interface VirtualScrollOptions {
  enabled: boolean;
  itemHeight: number;
  overscan: number;
  threshold: number;
}

export const VirtualScrollExtension = Extension.create<VirtualScrollOptions>({
  name: "virtualScroll",

  addOptions() {
    return {
      enabled: true,
      itemHeight: 40,
      overscan: 5,
      threshold: 100,
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handleScroll(view) {
            const dom = view.dom;
            if (!dom) return false;

            const scrollTop = dom.scrollTop;
            const viewportHeight = dom.clientHeight;
            const { itemHeight, overscan } = this.options;

            const blockContainers = dom.querySelectorAll(
              '[data-node-type="blockContainer"]'
            );
            const totalBlocks = blockContainers.length;

            const startIndex = Math.max(
              0,
              Math.floor(scrollTop / itemHeight) - overscan
            );

            const endIndex = Math.min(
              totalBlocks,
              Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan
            );

            blockContainers.forEach((container, index) => {
              const blockOuter = container.closest(
                '[data-node-type="blockOuter"]'
              );
              if (blockOuter) {
                if (index >= startIndex && index < endIndex) {
                  blockOuter.classList.remove("bn-virtual-hidden");
                  (blockOuter as HTMLElement).style.display = "";
                } else {
                  blockOuter.classList.add("bn-virtual-hidden");
                  (blockOuter as HTMLElement).style.display = "none";
                }
              }
            });

            return false;
          },
        },
      }),
    ];
  },
});

export interface VirtualScrollEditorProps {
  editor: BlockNoteEditor<any, any, any>;
  enabled?: boolean;
  itemHeight?: number;
  overscan?: number;
  children?: React.ReactNode;
}

export const VirtualScrollEditor: React.FC<VirtualScrollEditorProps> = ({
  editor,
  enabled = true,
  itemHeight = 40,
  overscan = 5,
  children,
}) => {
  const editorRef = useRef<HTMLElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 0 });

  useEffect(() => {
    if (!enabled) return;

    const updateVisibleRange = () => {
      if (!editorRef.current) return;

      const dom = editorRef.current;
      const newScrollTop = dom.scrollTop;
      const newViewportHeight = dom.clientHeight;

      setScrollTop(newScrollTop);
      setViewportHeight(newViewportHeight);

      const blockContainers = dom.querySelectorAll(
        '[data-node-type="blockContainer"]'
      );
      const totalBlocks = blockContainers.length;

      if (totalBlocks === 0) return;

      const startIndex = Math.max(
        0,
        Math.floor(newScrollTop / itemHeight) - overscan
      );

      const endIndex = Math.min(
        totalBlocks,
        Math.ceil(
          (newScrollTop + newViewportHeight) / itemHeight
        ) + overscan
      );

      setVisibleRange({ start: startIndex, end: endIndex });

      blockContainers.forEach((container, index) => {
        const blockOuter = container.closest(
          '[data-node-type="blockOuter"]'
        );
        if (blockOuter) {
          if (index >= startIndex && index < endIndex) {
            blockOuter.classList.remove("bn-virtual-hidden");
            (blockOuter as HTMLElement).style.display = "";
          } else {
            blockOuter.classList.add("bn-virtual-hidden");
            (blockOuter as HTMLElement).style.display = "none";
          }
        }
      });
    };

    const dom = editorRef.current;
    if (!dom) return;

    dom.addEventListener("scroll", updateVisibleRange, { passive: true });

    const resizeObserver = new ResizeObserver(updateVisibleRange);
    resizeObserver.observe(dom);

    updateVisibleRange();

    return () => {
      dom.removeEventListener("scroll", updateVisibleRange);
      resizeObserver.disconnect();
    };
  }, [enabled, itemHeight, overscan]);

  useEffect(() => {
    if (!enabled) return;

    const updateOnChange = () => {
      requestAnimationFrame(() => {
        if (editorRef.current) {
          const dom = editorRef.current;
          const blockContainers = dom.querySelectorAll(
            '[data-node-type="blockContainer"]'
          );
          const totalBlocks = blockContainers.length;

          const startIndex = Math.max(
            0,
            Math.floor(dom.scrollTop / itemHeight) - overscan
          );

          const endIndex = Math.min(
            totalBlocks,
            Math.ceil(
              (dom.scrollTop + dom.clientHeight) / itemHeight
            ) + overscan
          );

          setVisibleRange({ start: startIndex, end: endIndex });
        }
      });
    };

    editor.onChange(({ docChanged }) => {
      if (docChanged) {
        updateOnChange();
      }
    });
  }, [editor, enabled, itemHeight, overscan]);

  useEffect(() => {
    if (!enabled) return;

    const observer = new MutationObserver(() => {
      requestAnimationFrame(() => {
        if (editorRef.current) {
          const blockContainers = editorRef.current.querySelectorAll(
            '[data-node-type="blockContainer"]'
          );
          blockContainers.forEach((container, index) => {
            const blockOuter = container.closest(
              '[data-node-type="blockOuter"]'
            );
            if (blockOuter) {
              if (index >= visibleRange.start && index < visibleRange.end) {
                blockOuter.classList.remove("bn-virtual-hidden");
                (blockOuter as HTMLElement).style.display = "";
              }
            }
          });
        }
      });
    });

    if (editorRef.current) {
      observer.observe(editorRef.current, {
        childList: true,
        subtree: true,
      });
    }

    return () => observer.disconnect();
  }, [visibleRange, enabled]);

  return (
    <div
      ref={(el) => {
        editorRef.current = el;
      }}
      className={mergeCSSClasses(
        "bn-virtual-scroll-container",
        !enabled && "bn-virtual-scroll-disabled"
      )}
      style={{
        overflow: "auto",
        height: "100%",
        position: "relative",
      }}
    >
      {children}
    </div>
  );
};
