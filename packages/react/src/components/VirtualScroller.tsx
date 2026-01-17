import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { mergeCSSClasses } from "@blocknote/core";

interface VirtualScrollerProps<T> {
  items: T[];
  itemHeight: number;
  overscan?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  onItemsRendered?: (startIndex: number, endIndex: number) => void;
}

const VirtualScroller = forwardRef(<T extends any>, {
  items,
  itemHeight,
  overscan = 5,
  renderItem,
  className,
  onItemsRendered,
}: VirtualScrollerProps<T>, ref: React.Ref<HTMLDivElement>) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    setScrollTop(containerRef.current.scrollTop);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("scroll", handleScroll, { passive: true });
    setViewportHeight(container.clientHeight);
    setScrollTop(container.scrollTop);

    const resizeObserver = new ResizeObserver(() => {
      if (container) {
        setViewportHeight(container.clientHeight);
      }
    });
    resizeObserver.observe(container);

    return () => {
      container.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
    };
  }, [handleScroll]);

  const startIndex = Math.max(
    0,
    Math.floor(scrollTop / itemHeight) - overscan
  );

  const endIndex = Math.min(
    items.length,
    Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan
  );

  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;
  const totalHeight = items.length * itemHeight;

  useEffect(() => {
    if (onItemsRendered) {
      onItemsRendered(startIndex, endIndex);
    }
  }, [startIndex, endIndex, onItemsRendered]);

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        if (typeof ref === "function") {
          ref(el);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement>).current = el;
        }
      }}
      className={mergeCSSClasses("bn-virtual-scroller", className)}
      style={{
        overflow: "auto",
        position: "relative",
        height: "100%",
      }}
    >
      <div
        className="bn-virtual-spacer"
        style={{
          height: `${totalHeight}px`,
          position: "relative",
        }}
      >
        <div
          className="bn-virtual-content"
          style={{
            position: "absolute",
            top: `${offsetY}px`,
            left: 0,
            right: 0,
          }}
        >
          {visibleItems.map((item, index) => (
            <div
              key={startIndex + index}
              className="bn-virtual-item"
              style={{
                height: `${itemHeight}px`,
              }}
            >
              {renderItem(item, startIndex + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

VirtualScroller.displayName = "VirtualScroller";

export { VirtualScroller };
export type { VirtualScrollerProps };
