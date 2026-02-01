import { uploadToTmpFilesDotOrg_DEV_ONLY } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { useEffect, useMemo, useState } from "react";

function generateLargeDocument(blockCount: number) {
  const blocks = [];
  for (let i = 0; i < blockCount; i++) {
    blocks.push({
      type: "paragraph" as const,
      content: [
        {
          type: "text",
          text: `This is block number ${i + 1}. ` +
                "This is some sample content to make the block larger. " +
                "The quick brown fox jumps over the lazy dog.",
          styles: {},
        },
      ],
    });
    if (i % 10 === 0) {
      blocks.push({
        type: "heading" as const,
        props: {
          level: 2,
          textColor: "default",
          backgroundColor: "default",
          textAlignment: "left",
        },
        content: [
          {
            type: "text",
            text: `Heading ${Math.floor(i / 10) + 1}`,
            styles: { bold: true },
          },
        ],
      });
    }
    if (i % 5 === 0) {
      blocks.push({
        type: "bulletListItem" as const,
        content: [
          {
            type: "text",
            text: `Bullet item at block ${i}`,
            styles: {},
          },
        ],
      });
    }
  }
  return blocks;
}

export default function App() {
  const [blockCount, setBlockCount] = useState(600);
  const [isVirtualScrollEnabled, setIsVirtualScrollEnabled] = useState(true);
  const [renderTime, setRenderTime] = useState<number | null>(null);

  const initialContent = useMemo(() => {
    return generateLargeDocument(blockCount);
  }, [blockCount]);

  const editor = useCreateBlockNote({
    uploadFile: uploadToTmpFilesDotOrg_DEV_ONLY,
    initialContent,
  });

  useEffect(() => {
    if (editor) {
      const virtualScrollExtension = editor.getExtension("virtualScroll");
      if (virtualScrollExtension) {
        virtualScrollExtension.setEnabled?.(isVirtualScrollEnabled);
      }
    }
  }, [editor, isVirtualScrollEnabled]);

  useEffect(() => {
    if (editor) {
      const start = performance.now();
      const checkRendered = () => {
        const end = performance.now();
        setRenderTime(end - start);
      };
      setTimeout(checkRendered, 500);
    }
  }, [editor, initialContent]);

  const toggleVirtualScroll = () => {
    setIsVirtualScrollEnabled(!isVirtualScrollEnabled);
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px", padding: "10px", background: "#f5f5f5", borderRadius: "8px" }}>
        <h2>Virtual Scroll Performance Test</h2>
        <div style={{ marginBottom: "10px" }}>
          <label>
            Block Count: {blockCount}
            <input
              type="range"
              min="100"
              max="2000"
              step="100"
              value={blockCount}
              onChange={(e) => setBlockCount(Number(e.target.value))}
              style={{ marginLeft: "10px" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "10px" }}>
          <button
            onClick={toggleVirtualScroll}
            style={{
              padding: "8px 16px",
              backgroundColor: isVirtualScrollEnabled ? "#4CAF50" : "#f44336",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Virtual Scroll: {isVirtualScrollEnabled ? "ON" : "OFF"}
          </button>
        </div>
        {renderTime !== null && (
          <div style={{ marginTop: "10px" }}>
            <strong>Approximate Render Time:</strong> {renderTime.toFixed(2)}ms
          </div>
        )}
        <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
          <p><strong>Instructions:</strong></p>
          <ul>
            <li>Scroll up/down to test virtual scrolling</li>
            <li>Toggle Virtual Scroll ON/OFF to compare performance</li>
            <li>Open DevTools to monitor DOM node count and rendering performance</li>
            <li>Use different block counts to test scaling</li>
          </ul>
        </div>
      </div>
      <BlockNoteView editor={editor} />
    </div>
  );
}
