import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { createExtension, createStore } from "../../editor/BlockNoteExtension.js";

const VIRTUAL_SCROLL_THRESHOLD = 200;
const PLACEHOLDER_HEIGHT = 24;

interface VirtualScrollState {
  visibleBlockIds: Set<string>;
  rootMargin: number;
  enabled: boolean;
}

const virtualScrollPluginKey = new PluginKey("virtualScroll");

export const VirtualScrollExtension = createExtension<
  VirtualScrollState,
  "virtualScroll"
>(({ editor }) => {
  const store = createStore<VirtualScrollState>({
    visibleBlockIds: new Set<string>(),
    rootMargin: VIRTUAL_SCROLL_THRESHOLD,
    enabled: true,
  });

  let observer: IntersectionObserver | null = null;
  let scrollContainer: HTMLElement | null = null;
  const blockObservations = new Map<string, IntersectionObserverEntry>();

  const updateVisibleBlocks = () => {
    if (!scrollContainer) {
      return;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const rootMargin = store.state.rootMargin;
    const newVisibleIds = new Set<string>();

    const blocks = editor.document;
    const topThreshold = containerRect.top - rootMargin;
    const bottomThreshold = containerRect.bottom + rootMargin;

    blocks.forEach((block) => {
      const element = scrollContainer?.querySelector(
        `[data-node-type="blockContainer"][data-id="${block.id}"]`
      ) as HTMLElement;

      if (element) {
        const rect = element.getBoundingClientRect();
        if (rect.bottom >= topThreshold && rect.top <= bottomThreshold) {
          newVisibleIds.add(block.id);
        }
      } else {
        newVisibleIds.add(block.id);
      }
    });

    store.setState((state) => ({
      ...state,
      visibleBlockIds: newVisibleIds,
    }));
  };

  const setupIntersectionObserver = (dom: HTMLElement) => {
    scrollContainer = dom;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const blockId = entry.target.getAttribute("data-id");
          if (blockId) {
            blockObservations.set(blockId, entry);
          }
        });
        updateVisibleBlocks();
      },
      {
        root: null,
        rootMargin: `${VIRTUAL_SCROLL_THRESHOLD}px`,
        threshold: 0,
      }
    );

    const observeBlocks = () => {
      const blockElements = dom.querySelectorAll(
        '[data-node-type="blockContainer"]'
      );
      blockElements.forEach((el) => observer?.observe(el));
    };

    observeBlocks();

    const mutationObserver = new MutationObserver(() => {
      observeBlocks();
    });

    mutationObserver.observe(dom, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
    };
  };

  return {
    key: "virtualScroll",
    store,

    mount({ dom }) {
      if (store.state.enabled) {
        const cleanup = setupIntersectionObserver(dom);
        return cleanup;
      }
    },

    prosemirrorPlugins: [
      new Plugin({
        key: virtualScrollPluginKey,
        state: {
          init() {
            return DecorationSet.empty;
          },
          apply(tr, value, oldState, newState) {
            const meta = tr.getMeta(virtualScrollPluginKey);
            if (meta?.type === "updateDecorations") {
              return meta.decorations;
            }

            if (tr.docChanged) {
              return value.map(tr.mapping, tr.doc);
            }

            return value;
          },
        },
        props: {
          decorations(state) {
            return this.getState(state);
          },
        },
      }),
    ],

    isBlockVisible(blockId: string): boolean {
      if (!store.state.enabled) {
        return true;
      }
      return store.state.visibleBlockIds.has(blockId);
    },

    setEnabled(enabled: boolean) {
      store.setState((state) => ({
        ...state,
        enabled,
      }));
    },

    setRootMargin(margin: number) {
      store.setState((state) => ({
        ...state,
        rootMargin: margin,
      }));
    },

    refresh() {
      updateVisibleBlocks();
    },
  } as const;
});