import React, { useEffect, useRef } from "react";
import { BlockNoteViewRaw } from "../editor/BlockNoteView.js";
import { useBlockVirtualization } from "../hooks/useBlockVirtualization.js";

interface VirtualizedBlockNoteViewProps {
  editor: any;
  virtualization?: {
    enabled?: boolean;
    rootMargin?: string;
    threshold?: number;
  };
  editable?: boolean;
  children?: React.ReactNode;
}

export const VirtualizedBlockNoteView = React.memo(
  ({
    editor,
    virtualization,
    editable,
    children,
  }: VirtualizedBlockNoteViewProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { isVisible, setElementRef } = useBlockVirtualization({
      enabled: virtualization?.enabled,
      rootMargin: virtualization?.rootMargin,
      threshold: virtualization?.threshold,
    });

    useEffect(() => {
      if (containerRef.current) {
        setElementRef(containerRef.current);
      }
    }, [setElementRef]);

    return (
        <div ref={containerRef}>
          {isVisible ? (
            <BlockNoteViewRaw editor={editor} editable={editable}>
              {children}
            </BlockNoteViewRaw>
          ) : (
            <div
              style={{
                minHeight: "100px",
                minWidth: "100%",
                background: "transparent",
              }}
            />
          )}
        </div>
      );
  }
);

VirtualizedBlockNoteView.displayName = "VirtualizedBlockNoteView";
