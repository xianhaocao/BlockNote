import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { BlockNoteEditor } from "../../editor/BlockNoteEditor.js";
import type { Extension } from "../../editor/BlockNoteExtension.js";

export interface VirtualScrollOptions {
  /**
   * The number of blocks to render above and below the visible area (缓冲区大小)
   * @default 5
   */
  overscan?: number;

  /**
   * The height of each block in pixels (estimated)
   * @default 50
   */
  blockHeight?: number;

  /**
   * The threshold for enabling virtual scrolling (当块数量超过此值时启用)
   * @default 100
   */
  threshold?: number;

  /**
   * Whether to enable debug logging
   * @default false
   */
  debug?: boolean;
}

const PLUGIN_KEY = new PluginKey("virtualScroll");

/**
 * Virtual Scroll Extension for BlockNote
 *
 * This extension implements virtual scrolling to improve performance when
 * dealing with large documents. It only renders blocks that are visible
 * in the viewport plus a configurable overscan buffer.
 *
 * Features:
 * - Uses Intersection Observer API for efficient visibility detection
 * - Maintains document structure and editing capabilities
 * - Configurable overscan for smoother scrolling
 * - Automatic fallback when block count is below threshold
 *
 * @example
 * ```typescript
 * const editor = useCreateBlockNote({
 *   extensions: [
 *     createVirtualScroll({
 *       threshold: 100,  // 当块数量超过100时启用
 *       overscan: 5,     // 可视区域上下各多渲染5个块
 *       blockHeight: 50, // 每个块的预估高度
 *       debug: false,    // 是否启用调试日志
 *     })
 *   ]
 * });
 * ```
 */
export function createVirtualScroll(
  options: VirtualScrollOptions = {}
): Extension {
  const {
    overscan = 5,
    blockHeight = 50,
    threshold = 100,
    debug = false,
  } = options;

  return {
    key: "virtualScroll",

    // 使用 prosemirrorPlugins 来访问 editor
    prosemirrorPlugins: [
      new Plugin({
        key: PLUGIN_KEY,

        view(editorView) {
          // 获取 editor 实例
          const editor = (editorView as any).editor as
            | BlockNoteEditor<any, any, any>
            | undefined;

          if (!editor) {
            console.warn(
              "[VirtualScroll] Could not get editor instance from view"
            );
            return {};
          }

          let intersectionObserver: IntersectionObserver | null = null;
          const visibleBlocks = new Set<number>();
          let isEnabled = false;
          let unsubscribe: (() => void) | null = null;

          const container = editorView.dom as HTMLElement;

          const checkThreshold = () => {
            const blockCount = editor.document.length;
            const shouldEnable = blockCount > threshold;

            if (shouldEnable !== isEnabled) {
              isEnabled = shouldEnable;
              if (debug) {
                console.log(
                  `[VirtualScroll] ${isEnabled ? "Enabled" : "Disabled"} - Block count: ${blockCount}`
                );
              }

              // 启用/禁用时的样式更新
              if (isEnabled) {
                container.classList.add("bn-virtual-scroll-enabled");
              } else {
                container.classList.remove("bn-virtual-scroll-enabled");
                // 显示所有块
                const blockContainers = container.querySelectorAll(
                  '[data-node-type="blockContainer"]'
                );
                blockContainers.forEach((block) => {
                  const blockElement = block as HTMLElement;
                  blockElement.classList.remove("bn-block-virtual-hidden");
                  blockElement.style.height = "";
                  blockElement.style.overflow = "";
                  blockElement.style.opacity = "";
                  blockElement.style.pointerEvents = "";
                });
              }
            }
          };

          const updateBlockVisibility = () => {
            if (!isEnabled) return;

            const blockContainers = container.querySelectorAll(
              '[data-node-type="blockContainer"]'
            );

            blockContainers.forEach((block, index) => {
              const blockElement = block as HTMLElement;
              const isVisible = visibleBlocks.has(index);

              if (!isVisible) {
                // 隐藏块内容，显示占位符
                blockElement.classList.add("bn-block-virtual-hidden");
                blockElement.style.height = `${blockHeight}px`;
                blockElement.style.overflow = "hidden";
                blockElement.style.opacity = "0.3";
                blockElement.style.pointerEvents = "none";
              } else {
                // 显示块
                blockElement.classList.remove("bn-block-virtual-hidden");
                blockElement.style.height = "";
                blockElement.style.overflow = "";
                blockElement.style.opacity = "";
                blockElement.style.pointerEvents = "";
              }
            });
          };

          const initObserver = () => {
            if (intersectionObserver) {
              intersectionObserver.disconnect();
            }

            intersectionObserver = new IntersectionObserver(
              (entries) => {
                let hasChanges = false;

                entries.forEach((entry) => {
                  const blockIndex = parseInt(
                    (entry.target as HTMLElement).dataset.blockIndex || "-1",
                    10
                  );

                  if (blockIndex >= 0) {
                    if (entry.isIntersecting) {
                      if (!visibleBlocks.has(blockIndex)) {
                        visibleBlocks.add(blockIndex);
                        hasChanges = true;
                      }
                    } else {
                      if (visibleBlocks.has(blockIndex)) {
                        visibleBlocks.delete(blockIndex);
                        hasChanges = true;
                      }
                    }
                  }
                });

                if (hasChanges && isEnabled) {
                  if (debug) {
                    console.log(
                      `[VirtualScroll] Visible blocks:`,
                      Array.from(visibleBlocks).sort((a, b) => a - b)
                    );
                  }
                  updateBlockVisibility();
                }
              },
              {
                root: container.parentElement,
                rootMargin: `${overscan * blockHeight}px 0px`,
                threshold: 0,
              }
            );

            // 观察所有块容器
            const blockContainers = container.querySelectorAll(
              '[data-node-type="blockContainer"]'
            );
            blockContainers.forEach((block, index) => {
              (block as HTMLElement).dataset.blockIndex = index.toString();
              intersectionObserver?.observe(block);
            });
          };

          // 初始化
          const init = () => {
            checkThreshold();

            if (isEnabled) {
              initObserver();
            }

            // 监听文档变化
            unsubscribe = editor.onChange(() => {
              checkThreshold();
              if (isEnabled) {
                // 重新初始化 observer
                setTimeout(() => {
                  initObserver();
                }, 0);
              }
            });
          };

          // 延迟初始化以确保 DOM 已准备好
          setTimeout(init, 100);

          return {
            update: (view, prevState) => {
              // 文档结构变化时重新初始化
              if (view.state.doc !== prevState.doc) {
                if (isEnabled) {
                  setTimeout(() => {
                    initObserver();
                  }, 0);
                }
              }
            },
            destroy: () => {
              if (intersectionObserver) {
                intersectionObserver.disconnect();
                intersectionObserver = null;
              }

              if (unsubscribe) {
                unsubscribe();
                unsubscribe = null;
              }

              visibleBlocks.clear();
              isEnabled = false;

              container.classList.remove("bn-virtual-scroll-enabled");
            },
          };
        },
      }),
    ],
  };
}

export default createVirtualScroll;
