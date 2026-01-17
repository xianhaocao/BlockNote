import { BlockNoteView } from "@blocknote/react";
import { useCreateBlockNote } from "@blocknote/react";
import { useEffect, useState } from "react";

export default function App() {
  const [isVirtualizationEnabled, setIsVirtualizationEnabled] = useState(true);
  const [blockCount, setBlockCount] = useState(1000);
  const [renderTime, setRenderTime] = useState<number | null>(null);

  const editor = useCreateBlockNote({
    virtualization: isVirtualizationEnabled
      ? {
          enabled: true,
          rootMargin: "200px",
          threshold: 0.1,
        }
      : undefined,
  });

  useEffect(() => {
    if (editor.document.length < 100) {
      const startTime = performance.now();
      const blocks = [];
      for (let i = 0; i < blockCount; i++) {
        blocks.push({
          type: "paragraph",
          content: [
            {
              type: "text",
              text: `Block ${i + 1}: This is a sample block to demonstrate virtualization performance. With virtualization enabled, only blocks in the viewport are rendered, significantly improving performance for large documents.`,
              styles: {},
            },
          ],
        });
      }
      editor.replaceBlocks(editor.document, blocks);
      const endTime = performance.now();
      setRenderTime(endTime - startTime);
    }
  }, [editor, blockCount]);

  const handleBlockCountChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setBlockCount(parseInt(e.target.value));
    editor.replaceBlocks(editor.document, []);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "20px" }}>BlockNote Virtualization Demo</h1>
      
      <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
        <h2 style={{ marginTop: 0, marginBottom: "10px" }}>Configuration</h2>
        
        <div style={{ marginBottom: "10px" }}>
          <label style={{ marginRight: "10px" }}>
            <input
              type="checkbox"
              checked={isVirtualizationEnabled}
              onChange={(e) => setIsVirtualizationEnabled(e.target.checked)}
              style={{ marginRight: "5px" }}
            />
            Enable Virtualization
          </label>
        </div>
        
        <div style={{ marginBottom: "10px" }}>
          <label style={{ marginRight: "10px" }}>
            Block Count:
            <select
              value={blockCount}
              onChange={handleBlockCountChange}
              style={{ marginLeft: "5px", padding: "5px" }}
            >
              <option value={100}>100 blocks</option>
              <option value={500}>500 blocks</option>
              <option value={1000}>1000 blocks</option>
              <option value={2000}>2000 blocks</option>
            </select>
          </label>
        </div>
        
        {renderTime !== null && (
          <div style={{ marginTop: "10px", fontSize: "14px" }}>
            <strong>Initial Render Time:</strong> {renderTime.toFixed(2)}ms
          </div>
        )}
      </div>

      <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#e3f2fd", borderRadius: "8px" }}>
        <h3 style={{ marginTop: 0, marginBottom: "10px" }}>How Virtualization Works</h3>
        <p style={{ marginBottom: "10px" }}>
          When virtualization is enabled, BlockNote uses IntersectionObserver to detect which blocks are 
          visible in the viewport. Only visible blocks (and those within the root margin) are rendered, 
          significantly reducing the DOM size and improving performance.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Benefits:</strong>
        </p>
        <ul style={{ marginBottom: 0 }}>
          <li>Reduced DOM size</li>
          <li>Faster rendering</li>
          <li>Smoother scrolling</li>
          <li>Lower memory usage</li>
        </ul>
      </div>

      <div style={{ border: "1px solid #ccc", borderRadius: "8px", minHeight: "600px", padding: "20px" }}>
        <BlockNoteView editor={editor} />
      </div>

      <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#fff3cd", borderRadius: "8px" }}>
        <h3 style={{ marginTop: 0, marginBottom: "10px" }}>Performance Tips</h3>
        <ul>
          <li>Try toggling virtualization on/off to see the performance difference</li>
          <li>Increase the block count to see how virtualization scales</li>
          <li>Scroll through the document to observe smooth rendering</li>
          <li>Check the browser DevTools Performance tab for detailed metrics</li>
        </ul>
      </div>
    </div>
  );
}
