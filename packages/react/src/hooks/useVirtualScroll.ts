import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { VirtualScrollManager } from "@blocknote/core";

export interface UseVirtualScrollOptions {
  itemHeight: number;
  overscan: number;
  onRangeChange?: (startIndex: number, endIndex: number) => void;
}

export interface VirtualScrollResult {
  startIndex: number;
  endIndex: number;
  totalHeight: number;
  scrollTop: number;
  virtualRef: (element: HTMLElement | null) => void;
  updateItemHeight: (index: number, height: number) => void;
}

export function useVirtualScroll(
  totalItems: number,
  options: Partial<UseVirtualScrollOptions> = {}
): VirtualScrollResult {
  const {
    itemHeight = 40,
    overscan = 5,
    onRangeChange,
  } = options;

  const containerRef = useRef<HTMLElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const manager = useMemo(
    () => new VirtualScrollManager({ itemHeight, overscan }),
    [itemHeight, overscan]
  );

  useEffect(() => {
    manager.setTotalItems(totalItems);
  }, [totalItems, manager]);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const newScrollTop = containerRef.current.scrollTop;
    setScrollTop(newScrollTop);
  }, []);

  const handleResize = useCallback(() => {
    if (!containerRef.current) return;
    const newHeight = containerRef.current.clientHeight;
    setViewportHeight(newHeight);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("scroll", handleScroll, { passive: true });
    container.addEventListener("resize", handleResize);

    setScrollTop(container.scrollTop);
    setViewportHeight(container.clientHeight);

    const observer = new ResizeObserver(() => {
      handleResize();
    });
    observer.observe(container);

    return () => {
      container.removeEventListener("scroll", handleScroll);
      container.removeEventListener("resize", handleResize);
      observer.disconnect();
    };
  }, [handleScroll, handleResize]);

  const visibleRange = useMemo(() => {
    return manager.getVisibleRange(scrollTop, viewportHeight);
  }, [manager, scrollTop, viewportHeight]);

  useEffect(() => {
    if (onRangeChange) {
      onRangeChange(visibleRange.startIndex, visibleRange.endIndex);
    }
  }, [visibleRange, onRangeChange]);

  const totalHeight = useMemo(() => {
    return manager.getTotalHeight();
  }, [manager]);

  const virtualRef = useCallback((element: HTMLElement | null) => {
    containerRef.current = element;
  }, []);

  const updateItemHeight = useCallback(
    (index: number, height: number) => {
      manager.setItemHeight(index, height);
    },
    [manager]
  );

  return {
    startIndex: visibleRange.startIndex,
    endIndex: visibleRange.endIndex,
    totalHeight,
    scrollTop,
    virtualRef,
    updateItemHeight,
  };
}
