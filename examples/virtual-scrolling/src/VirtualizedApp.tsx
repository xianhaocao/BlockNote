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

// Simple virtual scrolling component for demonstration
const SimpleVirtualizedEditor: React.FC<{
  blockCount: number;
  estimatedBlockHeight: number;
}> = ({ blockCount, estimatedBlockHeight }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);
  const containerRef = React.useRef<HTMLDivElement>(null);
  
  // Calculate visible range
  const startIndex = Math.floor(scrollTop / estimatedBlockHeight);
  const endIndex = Math.min(
    blockCount - 1,
    startIndex + Math.ceil(containerHeight / estimatedBlockHeight) + 5
  );
  
  const visibleBlocks = [];
  for (let i = startIndex; i <= endIndex; i++) {
    if (i < blockCount) {
      let block;
      if (i % 5 === 0) {
        block = {
          type: 'heading',
          content: `Heading ${Math.floor(i / 5) + 1}`,
        };
      } else if (i % 7 === 0) {
        block = {
          type: 'bulletListItem',
          content: `List item ${Math.floor(i / 7) + 1} - This is a longer text to demonstrate different block heights and scrolling performance.`,
        };
      } else {
        block = {
          type: 'paragraph',
          content: `This is paragraph ${i}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
        };
      }
      visibleBlocks.push({ index: i, ...block });
    }
  }
  
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };
  
  const topSpacerHeight = startIndex * estimatedBlockHeight;
  const bottomSpacerHeight = (blockCount - endIndex - 1) * estimatedBlockHeight;
  const totalHeight = blockCount * estimatedBlockHeight;
  
  return (
    <div
      ref={containerRef}
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ height: topSpacerHeight }} />
        {visibleBlocks.map((block) => (
          <div
            key={block.index}
            style={{
              padding: '8px',
              borderBottom: '1px solid #eee',
              backgroundColor: block.index === 0 ? '#f0f8ff' : 'transparent',
              height: estimatedBlockHeight,
            }}
          >
            {block.type === 'heading' && (
              <h2>{block.content}</h2>
            )}
            {block.type === 'paragraph' && (
              <p>{block.content}</p>
            )}
            {block.type === 'bulletListItem' && (
              <li>{block.content}</li>
            )}
          </div>
        ))}
        <div style={{ height: bottomSpacerHeight }} />
      </div>
    </div>
  );
};

function App() {
  const [blockCount, setBlockCount] = useState(100);
  const [useVirtualization, setUseVirtualization] = useState(false);
  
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
  
  // Toggle virtualization
  const toggleVirtualization = useCallback(() => {
    setUseVirtualization(prev => !prev);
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
        <button onClick={toggleVirtualization}>
          {useVirtualization ? 'Disable' : 'Enable'} Virtualization
        </button>
      </div>
      
      <div className="editor-container" style={{ height: '600px', border: '1px solid #ccc' }}>
        {useVirtualization ? (
          <SimpleVirtualizedEditor
            blockCount={blockCount}
            estimatedBlockHeight={100}
          />
        ) : (
          <BlockNoteView editor={editor} />
        )}
      </div>
    </div>
  );
}

export default App;