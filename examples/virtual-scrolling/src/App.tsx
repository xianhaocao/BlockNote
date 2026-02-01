import React, { useState, useCallback, useMemo } from 'react';
import { BlockNoteViewRaw as BlockNoteView } from '@blocknote/react';
import { BlockNoteEditor } from '@blocknote/core';

// Create a simple function to generate test content
const generateTestContent = (blockCount: number) => {
  const blocks = [];
  
  for (let i = 0; i < blockCount; i++) {
    if (i % 5 === 0) {
      // Add a heading every 5 blocks
      blocks.push({
        id: `heading-${i}`,
        type: 'heading',
        props: { level: 2 },
        content: `Heading ${Math.floor(i / 5) + 1}`,
      });
    } else if (i % 7 === 0) {
      // Add a list item every 7 blocks
      blocks.push({
        id: `list-${i}`,
        type: 'bulletListItem',
        props: {},
        content: `List item ${Math.floor(i / 7) + 1} - This is a longer text to demonstrate different block heights and scrolling performance.`,
      });
    } else {
      // Add a paragraph
      blocks.push({
        id: `paragraph-${i}`,
        type: 'paragraph',
        props: {},
        content: `This is paragraph ${i}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.`,
      });
    }
  }
  
  return blocks;
};

function App() {
  const [blockCount, setBlockCount] = useState(100);
  
  // Create a memoized editor with the test content
  const editor = useMemo(() => {
    try {
      return BlockNoteEditor.create({
        initialContent: generateTestContent(blockCount),
      });
    } catch (error) {
      console.error('Error creating editor:', error);
      // Fallback to empty editor
      return BlockNoteEditor.create();
    }
  }, [blockCount]);
  
  // Function to add more blocks
  const addMoreBlocks = useCallback(() => {
    setBlockCount(prev => prev + 100);
  }, []);
  
  // Function to reset blocks
  const resetBlocks = useCallback(() => {
    setBlockCount(100);
  }, []);
  
  return (
    <div>
      <h1>BlockNote Performance Example</h1>
      <p>
        This example demonstrates the performance of BlockNote editor with large documents.
        Current block count: {blockCount}
      </p>
      
      <div className="controls">
        <button onClick={addMoreBlocks}>Add 100 Blocks</button>
        <button onClick={resetBlocks}>Reset to 100 Blocks</button>
      </div>
      
      <div className="editor-container">
        <BlockNoteView editor={editor} />
      </div>
    </div>
  );
}

export default App;