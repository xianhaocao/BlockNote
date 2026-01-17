# BlockNote Virtualization Demo

This example demonstrates how to use BlockNote's virtualization feature to improve performance with large documents.

## What is Virtualization?

Virtualization is a performance optimization technique that only renders blocks that are currently visible in the viewport, rather than rendering all blocks in the document. This significantly reduces the DOM size and improves rendering performance, especially for documents with hundreds or thousands of blocks.

## How to Use

1. Create an editor with virtualization enabled:

```typescript
const editor = useCreateBlockNote({
  virtualization: {
    enabled: true,
    rootMargin: "200px",
    threshold: 0.1,
  },
});
```

2. Render the editor as usual:

```typescript
<BlockNoteView editor={editor} />
```

## Configuration Options

- `enabled`: Whether to enable virtualization (default: `false`)
- `rootMargin`: The margin around the viewport in which blocks should be pre-rendered (default: `"200px"`)
- `threshold`: The threshold for considering a block as visible, from 0 to 1 (default: `0.1`)

## Performance Benefits

- **Reduced DOM size**: Only visible blocks are in the DOM
- **Faster rendering**: Less work for the browser to do
- **Smoother scrolling**: Better performance when scrolling through large documents
- **Lower memory usage**: Fewer DOM nodes means less memory consumption

## When to Use Virtualization

Virtualization is recommended when:
- Your documents contain more than 500 blocks
- You're experiencing performance issues with large documents
- Users are primarily reading rather than editing large documents

## Limitations

- Virtualization adds some complexity to the rendering process
- There may be a slight delay when scrolling to new content
- Some advanced features may need to be adjusted to work with virtualization

## Example

This demo creates a document with 1000 blocks to demonstrate the performance benefits of virtualization. Try scrolling through the document to see how smoothly it performs with virtualization enabled.
