import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import { createVirtualScrollManager, VirtualScrollManager } from "@blocknote/core";
import { BlockNoteEditor } from "@blocknote/core";
import { mergeCSSClasses } from "@blocknote/core";

export interface VirtualBlockGroupProps {
  editor: BlockNoteEditor;
  enabled?: boolean;
  itemHeight?: number;
  overscan?: number;
  children?: React.ReactNode;
}

export interface VirtualBlockGroupHandle {
  scrollToIndex: (index: number) => void;
  updateBlockCount: (count: number) => void;
  refresh: () => void;
}

export const VirtualBlockGroup = forwardRef<VirtualBlockGroupHandle, VirtualBlockGroupProps>(
  (props, ref) => {
    const { editor, enabled = true, itemHeight = 40, overscan = 5 } = props;
    
    const containerRef = useRef<HTMLDivElement>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(0);
    const [virtualScrollManager] = useState(
      () => createVirtualScrollManager({ itemHeight, overscan })
    );
    const [visibleRange, setVisibleRange] = useState({ startIndex: 0, endIndex: 0 });
    const [blockCount, setBlockCount] = useState(0);

    useImperativeHandle(ref, () => ({
      scrollToIndex: (index: number) => {
        if (containerRef.current) {
          const top = virtualScrollManager.getItemTop(index);
          containerRef.current.scrollTop = top;
        }
      },
      updateBlockCount: (count: number) => {
        setBlockCount(count);
        virtualScrollManager.setTotalItems(count);
      },
      refresh: () => {
        updateVisibleRange();
      },
    }));

    const updateVisibleRange = () => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const range = virtualScrollManager.getVisibleRange(
        containerRef.current.scrollTop,
        rect.height
      );
      setVisibleRange(range);
    };

    useEffect(() => {
      virtualScrollManager.setTotalItems(blockCount);
      updateVisibleRange();
    }, [blockCount, virtualScrollManager]);

    useEffect(() => {
      if (!enabled || !containerRef.current) return;

      const handleScroll = () => {
        if (containerRef.current) {
          setScrollTop(containerRef.current.scrollTop);
        }
      };

      const handleResize = () => {
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          setViewportHeight(rect.height);
        }
      };

      const container = containerRef.current;
      container.addEventListener("scroll", handleScroll);
      window.addEventListener("resize", handleResize);

      handleResize();
      updateVisibleRange();

      return () => {
        container.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
      };
    }, [enabled, virtualScrollManager]);

    useEffect(() => {
      updateVisibleRange();
    }, [scrollTop, viewportHeight]);

    const totalHeight = virtualScrollManager.getTotalHeight();

    return (
      <div
        ref={containerRef}
        className={mergeCSSClasses(
          "bn-block-group",
          "bn-virtual-scroll-container",
          !enabled && "bn-virtual-scroll-disabled"
        )}
        style={{
          overflowY: "auto",
          height: "100%",
          position: "relative",
        }}
        data-node-type="blockGroup"
      >
        <div
          className="bn-virtual-scroll-spacer"
          style={{
            height: totalHeight,
            position: "relative",
          }}
        >
          {React.Children.map(props.children, (child, index) => {
            if (index < visibleRange.startIndex || index >= visibleRange.endIndex) {
              return null;
            }
            
            const top = virtualScrollManager.getItemTop(index);
            
            return (
              <div
                key={index}
                className="bn-virtual-scroll-item"
                style={{
                  position: "absolute",
                  top: top,
                  left: 0,
                  right: 0,
                }}
              >
                {child}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);

VirtualBlockGroup.displayName = "VirtualBlockGroup";
