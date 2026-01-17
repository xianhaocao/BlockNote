import React, { useState, useEffect } from "react";
import { BlockNoteView } from "@blocknote/react";
import { createEditor } from "@blocknote/core";
import "@blocknote/react/style.css";
import { VirtualScroll } from "@blocknote/core/extensions/VirtualScroll/VirtualScrollExtension";

const App = () => {
  const [blockCount, setBlockCount] = useState(100);
  const [virtualScrollEnabled, setVirtualScrollEnabled] = useState(true);
  const [performanceMetrics, setPerformanceMetrics] = useState({ nodes: 0, fps: 0 });

  const editor = createEditor({
    extensions: [
      VirtualScroll.configure({
        enabled: virtualScrollEnabled,
        itemHeight: 40,
        overscan: 5,
        threshold: 100,
      }),
    ],
  });

  useEffect(() => {
    editor.clearContent();
    for (let i = 0; i < blockCount; i++) {
      editor.insertBlock({
        type: "paragraph",
        content: `Block ${i + 1}: This is a test block to demonstrate virtual scrolling performance.`,
      });
    }
  }, [blockCount, editor]);

  const updateMetrics = () => {
    const container = document.querySelector(".bn-editor-content");
    if (container) {
      const nodes = container.querySelectorAll(".bn-block-container:not(.bn-block-hidden)");
      setPerformanceMetrics((prev) => ({
        ...prev,
        nodes: nodes.length,
      }));
    }
  };

  useEffect(() => {
    const interval = setInterval(updateMetrics, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "20px", padding: "15px", border: "1px solid #ddd", borderRadius: "8px" }}>
        <h2>Virtual Scroll Performance Test</h2>
        <div style={{ marginBottom: "15px" }}>
          <label style={{ marginRight: "10px" }}>
            Block Count: <input
              type="number"
              min="10"
              max="2000"
              step="50"
              value={blockCount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBlockCount(Number(e.target.value))}
              style={{ padding: "5px", marginLeft: "10px" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "15px" }}>
          <label style={{ marginRight: "10px" }}>
            <input
              type="checkbox"
              checked={virtualScrollEnabled}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVirtualScrollEnabled(e.target.checked)}
            />
            Enable Virtual Scroll
          </label>
        </div>
        <div style={{ fontSize: "14px", color: "#666" }}>
          <p>Visible Nodes: {performanceMetrics.nodes} / {blockCount}</p>
          <p>Performance: {performanceMetrics.nodes < 50 ? "Excellent" : performanceMetrics.nodes < 100 ? "Good" : "Fair"}</p>
        </div>
      </div>
      <div style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
        <BlockNoteView
          editor={editor}
          virtualScroll={{
            enabled: virtualScrollEnabled,
            itemHeight: 40,
            overscan: 5,
            threshold: 100,
          }}
        />
      </div>
    </div>
  );
};

export default App;
