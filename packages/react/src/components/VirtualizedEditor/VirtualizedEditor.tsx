import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
  ReactNode,
} from "react";
import { useBlockNoteEditor } from "../../hooks/useBlockNoteEditor.js";
import { useEditorState } from "../../hooks/useEditorState.js";
import { mergeCSSClasses } from "@blocknote/core";

interface VirtualizedEditorProps {
  children: (blocks: any[], startIndex: number) => ReactNode;
  estimatedBlockHeight?: number;
  overscan?: number;
  className?: string;
}

export const VirtualizedEditor: React.FC<VirtualizedEditorProps> = ({
  children,
  estimatedBlockHeight = 100,
  overscan = 5,
  className,
}) => {
  const editor = useBlockNoteEditor();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [blockHeights, setBlockHeights] = useState<Record<string, number>>({});

  // Get document from editor state
  const document = useEditorState({
    selector: (snapshot) => snapshot.editor?.document || { content: [] },
  });

  // Get all blocks from the document
  const blocks = useMemo(() => {
    if (!document || !document.content) return [];
    
    const extractBlocks = (content: any[]): any[] => {
      let result: any[] = [];
      for (const item of content) {
        result.push(item);
        if (item.children && item.children.length > 0) {
          result = result.concat(extractBlocks(item.children));
        }
      }
      return result;
    };
    
    return extractBlocks(document.content);
  }, [document]);

  // Calculate total height
  const totalHeight = useMemo(() => {
    return blocks.reduce((height, block) => {
      return height + (blockHeights[block.id] || estimatedBlockHeight);
    }, 0);
  }, [blocks, blockHeights, estimatedBlockHeight]);

  // Update container dimensions and scroll position
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
        setScrollTop(containerRef.current.scrollTop);
      }
    };

    updateDimensions();
    
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", updateDimensions);
      window.addEventListener("resize", updateDimensions);
      
      return () => {
        container.removeEventListener("scroll", updateDimensions);
        window.removeEventListener("resize", updateDimensions);
      };
    }
  }, []);

  // Calculate visible range
  const visibleRange = useMemo(() => {
    let startHeight = 0;
    let startIndex = 0;
    let endIndex = 0;
    
    // Find start index
    for (let i = 0; i < blocks.length; i++) {
      const blockHeight = blockHeights[blocks[i].id] || estimatedBlockHeight;
      if (startHeight + blockHeight > scrollTop) {
        startIndex = Math.max(0, i - overscan);
        break;
      }
      startHeight += blockHeight;
    }
    
    // Find end index
    let currentHeight = startHeight;
    for (let i = startIndex; i < blocks.length; i++) {
      const blockHeight = blockHeights[blocks[i].id] || estimatedBlockHeight;
      currentHeight += blockHeight;
      
      if (currentHeight > scrollTop + containerHeight) {
        endIndex = Math.min(blocks.length - 1, i + overscan);
        break;
      }
      endIndex = i;
    }
    
    return { startIndex, endIndex };
  }, [blocks, blockHeights, scrollTop, containerHeight, estimatedBlockHeight, overscan]);

  // Get visible blocks
  const visibleBlocks = useMemo(() => {
    return blocks.slice(visibleRange.startIndex, visibleRange.endIndex + 1);
  }, [blocks, visibleRange]);

  // Calculate top spacer height
  const topSpacerHeight = useMemo(() => {
    let height = 0;
    for (let i = 0; i < visibleRange.startIndex && i < blocks.length; i++) {
      height += blockHeights[blocks[i].id] || estimatedBlockHeight;
    }
    return height;
  }, [blocks, visibleRange.startIndex, blockHeights, estimatedBlockHeight]);

  // Calculate bottom spacer height
  const bottomSpacerHeight = useMemo(() => {
    let height = 0;
    for (let i = visibleRange.endIndex + 1; i < blocks.length; i++) {
      height += blockHeights[blocks[i].id] || estimatedBlockHeight;
    }
    return height;
  }, [blocks, visibleRange.endIndex, blockHeights, estimatedBlockHeight]);

  // Update block height when a block is rendered
  const updateBlockHeight = useCallback((blockId: string, height: number) => {
    setBlockHeights((prev) => ({
      ...prev,
      [blockId]: height,
    }));
  }, []);

  return (
    <div
      ref={containerRef}
      className={mergeCSSClasses("bn-virtualized-editor", className)}
      style={{
        height: "100%",
        overflow: "auto",
        position: "relative",
      }}
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        <div style={{ height: topSpacerHeight }} />
        <div>
          {children(visibleBlocks, visibleRange.startIndex)}
        </div>
        <div style={{ height: bottomSpacerHeight }} />
      </div>
    </div>
  );
};