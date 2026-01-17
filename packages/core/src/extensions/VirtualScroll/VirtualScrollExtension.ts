import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { createVirtualScrollManager, VirtualScrollManager } from "../../utils/virtualScroll.js";

export interface VirtualScrollOptions {
  enabled: boolean;
  itemHeight?: number;
  overscan?: number;
  threshold?: number;
}

export const VirtualScrollPluginKey = new PluginKey<VirtualScrollState>("virtualScroll");

export interface VirtualScrollState {
  enabled: boolean;
  scrollTop: number;
  viewportHeight: number;
  visibleBlockIndexes: Set<number>;
  manager: VirtualScrollManager;
}

export const VirtualScroll = Extension.create<VirtualScrollOptions>({
  name: "virtualScroll",

  addOptions() {
    return {
      enabled: true,
      itemHeight: 40,
      overscan: 5,
      threshold: 500,
    };
  },

  addProseMirrorPlugins() {
    const options = this.options;
    const manager = createVirtualScrollManager({
      itemHeight: options.itemHeight,
      overscan: options.overscan,
    }, options.threshold);

    return [
      new Plugin({
        key: VirtualScrollPluginKey,
        state: {
          init() {
            return {
              enabled: options.enabled,
              scrollTop: 0,
              viewportHeight: 0,
              visibleBlockIndexes: new Set<number>(),
              manager,
            } as VirtualScrollState;
          },
          apply(tr, value) {
            const meta = tr.getMeta(VirtualScrollPluginKey);
            if (meta) {
              return { ...value, ...meta };
            }
            return value;
          },
        },
        props: {
          decorations(state) {
            const pluginState = VirtualScrollPluginKey.getState(state);
            
            if (!pluginState?.enabled || !pluginState.manager.shouldEnableVirtualScroll()) {
              return null;
            }

            const doc = state.doc;
            const decorations: Decoration[] = [];
            let blockIndex = 0;

            const { from: selectionFrom, to: selectionTo } = state.selection;

            doc.descendants((node, pos) => {
              if (node.type.name === "blockContainer") {
                const nodeRange = { from: pos, to: pos + node.nodeSize };
                const isInSelection = selectionFrom <= nodeRange.to && selectionTo >= nodeRange.from;
                const isVisible = pluginState.visibleBlockIndexes.has(blockIndex);
                
                const shouldHide = !isVisible && !isInSelection;
                
                if (shouldHide) {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      style: "display: none;",
                      class: "bn-block-hidden",
                    })
                  );
                } else {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      style: "",
                      class: isInSelection ? "bn-block-visible bn-block-selected" : "bn-block-visible",
                    })
                  );
                }
                
                blockIndex++;
              }
              
              return true;
            });

            return DecorationSet.create(doc, decorations);
          },
        },
        view(editorView) {
          const updateVisibleBlocks = () => {
            const pluginState = VirtualScrollPluginKey.getState(editorView.state);
            
            if (!pluginState?.enabled) {
              return;
            }

            const dom = editorView.dom as HTMLElement;
            const scrollContainer = dom.querySelector(".bn-editor-content") as HTMLElement;
            
            if (!scrollContainer) {
              return;
            }

            const rect = scrollContainer.getBoundingClientRect();
            const { startIndex, endIndex } = pluginState.manager.getVisibleRange(
              scrollContainer.scrollTop,
              rect.height
            );

            const visibleBlockIndexes = new Set<number>();
            for (let i = startIndex; i < endIndex; i++) {
              visibleBlockIndexes.add(i);
            }

            editorView.dispatch(
              editorView.state.tr.setMeta(VirtualScrollPluginKey, {
                scrollTop: scrollContainer.scrollTop,
                viewportHeight: rect.height,
                visibleBlockIndexes,
              })
            );
          };

          const updateBlockHeights = () => {
            const pluginState = VirtualScrollPluginKey.getState(editorView.state);
            
            if (!pluginState?.enabled) {
              return;
            }

            const dom = editorView.dom as HTMLElement;
            const blockContainers = dom.querySelectorAll<HTMLElement>(".bn-block-container");
            
            blockContainers.forEach((container, index) => {
              if (container.offsetHeight > 0) {
                pluginState.manager.setHeight(index, container.offsetHeight);
              }
            });
            
            pluginState.manager.setTotalItems(blockContainers.length);
          };

          const handleScroll = () => {
            requestAnimationFrame(updateVisibleBlocks);
          };

          const handleResize = () => {
            requestAnimationFrame(updateVisibleBlocks);
            requestAnimationFrame(updateBlockHeights);
          };

          const handleDocumentChange = () => {
            requestAnimationFrame(updateBlockHeights);
            requestAnimationFrame(updateVisibleBlocks);
          };

          const scrollContainer = editorView.dom?.querySelector(".bn-editor-content");
          const observer = new MutationObserver(handleDocumentChange);
          
          if (scrollContainer) {
            scrollContainer.addEventListener("scroll", handleScroll);
            observer.observe(scrollContainer, {
              attributes: true,
              childList: true,
              subtree: true,
              characterData: true,
            });
          }
          window.addEventListener("resize", handleResize);

          updateBlockHeights();
          updateVisibleBlocks();

          return {
            destroy() {
              if (scrollContainer) {
                scrollContainer.removeEventListener("scroll", handleScroll);
              }
              observer.disconnect();
              window.removeEventListener("resize", handleResize);
            },
          };
        },
      }),
    ];
  },
});
