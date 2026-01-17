import { Extension } from "@tiptap/core";
import { Plugin } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { mergeCSSClasses } from "../../util/browser.js";

export interface VirtualScrollOptions {
  enabled: boolean;
  itemHeight: number;
  overscan: number;
  threshold: number;
}

export const VirtualScroll = Extension.create<VirtualScrollOptions>({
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
        state: {
          init() {
            return {
              visibleRange: { start: 0, end: 0 },
              scrollTop: 0,
              viewportHeight: 0,
            };
          },
          apply(tr, value, oldState, newState) {
            const meta = tr.getMeta(this);
            if (meta) {
              return { ...value, ...meta };
            }
            return value;
          },
        },

        props: {
          decorations(state) {
            if (!this.options.enabled) {
              return null;
            }

            const doc = state.doc;
            const virtualState = this.getState(state);
            const { start, end } = virtualState.visibleRange;

            const decorations: Decoration[] = [];
            let blockIndex = 0;

            doc.descendants((node, pos) => {
              if (node.type.name === "blockContainer") {
                if (blockIndex < start || blockIndex >= end) {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      class: mergeCSSClasses(
                        "bn-block-container",
                        "bn-virtual-hidden",
                      ),
                      style: { display: "none" },
                    }),
                  );
                }
                blockIndex++;
              }
              return true;
            });

            return DecorationSet.create(doc, decorations);
          },

          scrollMarginBox(view) {
            if (!this.options.enabled) {
              return null;
            }

            const dom = view.dom;
            const virtualState = this.getState(view.state);
            const { start, end } = virtualState.visibleRange;
            const { itemHeight } = this.options;

            let totalHeight = 0;
            view.state.doc.descendants((node) => {
              if (node.type.name === "blockContainer") {
                totalHeight += itemHeight;
              }
              return true;
            });

            return {
              top: start * itemHeight,
              height: totalHeight,
            };
          },
        },

        view(editorView) {
          const handleScroll = () => {
            const dom = editorView.dom;
            const scrollTop = dom.scrollTop;
            const viewportHeight = dom.clientHeight;
            const { itemHeight, overscan } = this.options;

            const start = Math.max(
              0,
              Math.floor(scrollTop / itemHeight) - overscan,
            );

            let totalBlocks = 0;
            editorView.state.doc.descendants((node) => {
              if (node.type.name === "blockContainer") {
                totalBlocks++;
              }
              return true;
            });

            const end = Math.min(
              totalBlocks,
              Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan,
            );

            editorView.dispatch(
              editorView.state.tr.setMeta(this, {
                visibleRange: { start, end },
                scrollTop,
                viewportHeight,
              }),
            );
          };

          const handleResize = () => {
            handleScroll();
          };

          setTimeout(() => {
            const dom = editorView.dom;
            if (dom) {
              dom.addEventListener("scroll", handleScroll, { passive: true });

              const resizeObserver = new ResizeObserver(handleResize);
              resizeObserver.observe(dom);

              handleScroll();
            }
          }, 0);

          return {
            destroy() {
              const dom = editorView.dom;
              if (dom) {
                dom.removeEventListener("scroll", handleScroll);
              }
            },
          };
        },
      }),
    ];
  },
});
