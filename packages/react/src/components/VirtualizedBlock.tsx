import React, { ReactNode, useEffect, useRef } from "react";
import { useBlockVirtualization } from "../hooks/useBlockVirtualization.js";

interface VirtualizedBlockProps {
  children: ReactNode;
  enabled?: boolean;
  rootMargin?: string;
  threshold?: number;
  placeholder?: ReactNode;
  onVisibilityChange?: (isVisible: boolean) => void;
}

export const VirtualizedBlock = React.memo(
  ({
    children,
    enabled = true,
    rootMargin = "200px",
    threshold = 0.1,
    placeholder,
    onVisibilityChange,
  }: VirtualizedBlockProps) => {
    const { isVisible, setElementRef } = useBlockVirtualization({
      enabled,
      rootMargin,
      threshold,
    });

    const prevIsVisibleRef = useRef(isVisible);

    useEffect(() => {
      if (prevIsVisibleRef.current !== isVisible) {
        onVisibilityChange?.(isVisible);
        prevIsVisibleRef.current = isVisible;
      }
    }, [isVisible, onVisibilityChange]);

    return (
      <div
        ref={setElementRef}
        style={{
          minHeight: isVisible ? "auto" : "1px",
          minWidth: "1px",
        }}
      >
        {isVisible ? children : placeholder}
      </div>
    );
  }
);

VirtualizedBlock.displayName = "VirtualizedBlock";
