import { BlockNoteEditor, VirtualizationExtension } from '@blocknote/core';
import { BlockNoteView, useCreateBlockNote } from '@blocknote/react';
import '@blocknote/react/style.css';
import { useState } from 'react';
import './App.css';

function App() {
  const [blockCount, setBlockCount] = useState(100);
  const [isVirtualizationEnabled, setIsVirtualizationEnabled] = useState(true);
  
  const extensions = isVirtualizationEnabled 
    ? [VirtualizationExtension({ enabled: true })]
    : [];

  const editor: BlockNoteEditor = useCreateBlockNote({
    extensions,
  });

  const addBlocks = () => {
    for (let i = 0; i < blockCount; i++) {
      editor.insertBlocks(
        [{ type: 'paragraph', content: `Block ${i + 1}: This is a test block for virtualization performance testing.` }],
        'end'
      );
    }
  };

  const clearBlocks = () => {
    editor.removeBlocks(editor.topLevelBlocks);
  };

  const getBlockCount = () => {
    return editor.topLevelBlocks.length;
  };

  return (
    <div className="app-container">
      <div className="control-panel">
        <h1>BlockNote Virtualization Test</h1>
        <div className="control-group">
          <label>Block Count to Add:</label>
          <input
            type="number"
            value={blockCount}
            onChange={(e) => setBlockCount(Number(e.target.value))}
            min={10}
            max={1000}
          />
        </div>
        <div className="control-group">
          <label>
            <input
              type="checkbox"
              checked={isVirtualizationEnabled}
              onChange={(e) => setIsVirtualizationEnabled(e.target.checked)}
            />
            Enable Virtualization
          </label>
        </div>
        <div className="control-group">
          <button onClick={addBlocks} className="btn-primary">
            Add {blockCount} Blocks
          </button>
          <button onClick={clearBlocks} className="btn-secondary">
            Clear All Blocks
          </button>
        </div>
        <div className="stats">
          <p>Total Blocks: <strong>{getBlockCount()}</strong></p>
          <p>Virtualization: <strong>{isVirtualizationEnabled ? 'ON' : 'OFF'}</strong></p>
        </div>
        <div className="tips">
          <h3>Test Tips:</h3>
          <ul>
            <li>Add 500+ blocks to test performance</li>
            <li>Scroll up and down to test smoothness</li>
            <li>Compare with virtualization ON/OFF</li>
            <li>Check browser DevTools for FPS metrics</li>
          </ul>
        </div>
      </div>
      <div className="editor-container">
        <BlockNoteView editor={editor} />
      </div>
    </div>
  );
}

export default App;
