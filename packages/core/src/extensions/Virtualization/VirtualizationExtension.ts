import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { Node as ProsemirrorNode } from "prosemirror-model";
import { createExtension } from "../../editor/BlockNoteExtension.js";
import type { BlockNoteEditor } from "../../editor/BlockNoteEditor.js";

// Store for block positions
export interface BlockPositionStore {
  blockPositions: Map<string, { top: number; height: number; dom: HTMLElement }>;
}

export const VirtualizationPluginKey = new PluginKey<BlockPositionStore>(
  "virtualization"
);

/**
 * Options for the Virtualization Extension
 */
export interface VirtualizationOptions {
  /**
   * The minimum number of blocks to keep rendered above and below the viewport
   * Default: 10
   */
  overscan?: number;
  
  /**
   * Enable/disable virtualization
   * Default: true
   */
  enabled?: boolean;
  
  /**
   * Minimum number of blocks before virtualization kicks in
   * Default: 50
   */
  minBlocks?: number;
}

const defaultOptions: VirtualizationOptions = {
  overscan: 10,
  enabled: true,
  minBlocks: 50,
};

export const VirtualizationExtension = createExtension(
  ({
    options,
  }: {
    options?: VirtualizationOptions;
  }) => {
    const { overscan, enabled, minBlocks } = { ...defaultOptions, ...options };

    return {
      key: "virtualization",
      prosemirrorPlugins: [
        new Plugin({
          key: VirtualizationPluginKey,
          state: {
            init() {
              return {
                blockPositions: new Map(),
              };
            },
            apply(tr, pluginState) {
              const newState = { ...pluginState };

              // Check if we should update block positions
              if (tr.docChanged) {
                newState.blockPositions = new Map();
              }

              return newState;
            },
          },
          props: {
            decorations(state) {
              if (!enabled) {
                return null;
              }

              const doc = state.doc;
              let blockCount = 0;

              // Count the number of blocks
              doc.descendants((node) => {
                if (node.type.isInGroup("bnBlock")) {
                  blockCount++;
                }
              });

              // Don't virtualize if there are fewer than minBlocks
              if (blockCount < minBlocks!) {
                return null;
              }

              const decorations: Decoration[] = [];
              let currentBlockIndex = 0;

              doc.descendants((node, pos) => {
                if (node.type.isInGroup("bnBlock")) {
                  currentBlockIndex++;
                }
              });

              return DecorationSet.create(doc, decorations);
            },
          },
        }),
      ],
    };
  }
);

/**
 * Get the virtualization store from the editor
 */
export function getVirtualizationStore(
  editor: BlockNoteEditor
): BlockPositionStore | undefined {
  return VirtualizationPluginKey.getState(editor._tiptapEditor.state);
}

/**
 * Update block positions based on DOM measurements
 */
export function updateBlockPositions(editor: BlockNoteEditor): void {
  const store = getVirtualizationStore(editor);
  if (!store) return;

  const dom = editor.domElement;
  if (!dom) return;

  const blockElements = dom.querySelectorAll(
    '[data-content-type], .bn-block-content'
  );

  store.blockPositions.clear();

  blockElements.forEach((element) => {
    const blockId = element.getAttribute("data-id");
    const rect = element.getBoundingClientRect();
    const editorRect = dom.getBoundingClientRect();

    if (blockId) {
      store.blockPositions.set(blockId, {
        top: rect.top - editorRect.top,
        height: rect.height,
        dom: element as HTMLElement,
      });
    }
  });
}

/**
 * Get block IDs that are currently in view
 */
export function getBlockIdsInView(
  editor: BlockNoteEditor,
  scrollTop: number,
  viewHeight: number,
  additionalBlockIds: string[] = []
): string[] {
  const store = getVirtualizationStore(editor);
  if (!store) return [];

  const visibleIds: string[] = [];
  const buffer = (store.blockPositions.size * 0.05) || 5; // 5% buffer or min 5 blocks

  store.blockPositions.forEach((pos, id) => {
    const isVisible =
      pos.top + pos.height > scrollTop - buffer * 50 && // buffer * avg block height
      pos.top < scrollTop + viewHeight + buffer * 50;

    if (isVisible) {
      visibleIds.push(id);
    }
  });

  // Add additional block IDs that should be visible (e.g., cursor position)
  additionalBlockIds.forEach((id) => {
    if (!visibleIds.includes(id)) {
      visibleIds.push(id);
    }
  });

  return visibleIds;
}

/**
 * Get the block ID that contains the current cursor position
 */
export function getCursorBlockId(editor: BlockNoteEditor): string | null {
  const store = getVirtualizationStore(editor);
  if (!store) return null;

  // Get the cursor position
  const selection = editor._tiptapEditor.state.selection;
  const from = selection.from;

  // Find the block that contains this position
  let foundBlockId: string | null = null;

  store.blockPositions.forEach((pos, id) => {
    if (pos.dom) {
      // Check if the cursor is within this block's DOM
      const domNode = pos.dom;
      const selectionNode = editor.prosemirrorView?.nodeDOM(from);
      
      if (selectionNode && domNode.contains(selectionNode as Node)) {
        foundBlockId = id;
      }
    }
  });

  return foundBlockId;
}

/**
 * Scroll a block into view
 */
export function scrollBlockIntoView(
  editor: BlockNoteEditor,
  blockId: string,
  behavior: "auto" | "smooth" | "instant" = "auto"
): void {
  const store = getVirtualizationStore(editor);
  if (!store) return;

  const blockPosition = store.blockPositions.get(blockId);
  if (!blockPosition || !blockPosition.dom) return;

  blockPosition.dom.scrollIntoView({ behavior, block: "nearest" });
}
