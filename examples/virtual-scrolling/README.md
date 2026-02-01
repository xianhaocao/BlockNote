# BlockNote Virtual Scrolling Example

This example demonstrates the virtual scrolling functionality for handling large documents in BlockNote editor.

## What is Virtual Scrolling?

Virtual scrolling is a technique that improves performance when rendering large lists by only rendering the items that are currently visible in the viewport. This significantly reduces the number of DOM nodes and improves rendering performance.

## Features Demonstrated

1. **Dynamic Content Generation**: The example generates a large number of blocks with different types (headings, paragraphs, lists) to simulate a real-world scenario.

2. **Performance Comparison**: You can toggle between virtualized and non-virtualized rendering to see the performance difference.

3. **Dynamic Content Loading**: Add more blocks to the document to see how the virtual scrolling handles growing content.

## How to Use

1. Toggle virtualization on/off using the "Enable/Disable Virtualization" button.
2. Add more blocks to test performance with larger documents.
3. Reset the document to the initial state.

## Implementation Details

The virtual scrolling implementation is located in `/packages/react/src/components/VirtualizedEditor/VirtualizedEditor.tsx`. It:

- Calculates the visible range of blocks based on scroll position
- Renders only the visible blocks plus an overscan buffer
- Uses spacer elements to maintain proper scroll height
- Dynamically measures block heights for accurate scrolling

## Performance Benefits

With virtual scrolling enabled:
- Only a fraction of the total blocks are rendered as DOM nodes
- Memory usage remains constant regardless of document size
- Scrolling performance is consistent even with thousands of blocks

## Running the Example

```bash
cd examples/virtual-scrolling
npm install
npm run dev
```

Then open your browser to the provided URL.