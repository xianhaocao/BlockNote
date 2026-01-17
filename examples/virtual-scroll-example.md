# Virtual Scroll Example

This example demonstrates how to use virtual scrolling in BlockNote to improve performance with large documents.

## Basic Usage

```tsx
import { BlockNoteView, createBlockNote } from "@blocknote/react";
import "@blocknote/react/style.css";

function App() {
  const editor = useMemo(() => createBlockNote(), []);

  return (
    <div style={{ height: "100vh", overflow: "auto" }}>
      <BlockNoteView
        editor={editor}
        virtualScroll={{
          enabled: true,
          itemHeight: 40,
          overscan: 5,
        }}
      />
    </div>
  );
}
```

## VirtualScrollOptions

- `enabled` (required): Enable or disable virtual scrolling
- `itemHeight` (optional, default: 40): Estimated height of each block in pixels
- `overscan` (optional, default: 5): Number of blocks to render outside the visible viewport
- `threshold` (optional, default: 100): Minimum number of blocks required to enable virtual scrolling

## Performance Benefits

1. **Reduced DOM Nodes**: Only blocks in the visible viewport are rendered
2. **Faster Rendering**: Less work for the browser to paint and layout
3. **Smoother Scrolling**: Better scroll performance with large documents
4. **Lower Memory Usage**: Fewer DOM elements means less memory consumption

## Expected Performance Improvements

- With 500 blocks: ~70% reduction in DOM nodes
- With 1000 blocks: ~80% reduction in DOM nodes
- With 2000 blocks: ~90% reduction in DOM nodes

## Best Practices

1. **Enable for Large Documents**: Use virtual scrolling when you expect more than 100 blocks
2. **Tune Item Height**: Adjust `itemHeight` to match your average block height for better scroll positioning
3. **Adjust Overscan**: Increase `overscan` for smoother scrolling at the cost of more DOM nodes
4. **Test Performance**: Use browser DevTools to measure actual DOM node count and rendering performance

## Testing Performance

1. Open browser DevTools (F12)
2. Go to Performance tab
3. Click Record and scroll through the document
4. Stop recording and analyze the frame rate
5. Compare with virtual scroll enabled/disabled

## Browser Compatibility

Virtual scrolling uses standard DOM APIs and works in all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Known Limitations

1. **Initial Estimation**: The system uses estimated block heights. Actual heights may vary.
2. **Dynamic Content**: Blocks with dynamic content may cause scroll position jumps.
3. **Nested Blocks**: Complex nested block structures may require additional tuning.

## Troubleshooting

### Issue: Scroll position is jumpy
**Solution**: Increase `overscan` value to render more blocks outside the viewport

### Issue: Blocks appear/disappear too quickly
**Solution**: Adjust `itemHeight` to match your actual block height more closely

### Issue: Performance is still poor
**Solution**: 
- Check if virtual scroll is actually enabled (look for `data-virtual-scroll="true"` attribute)
- Verify DOM node count in DevElements panel
- Ensure container has proper height and overflow settings

## Advanced Usage

```tsx
import { BlockNoteView, createBlockNote, useVirtualScroll } from "@blocknote/react";
import "@blocknote/react/style.css";

function AdvancedApp() {
  const [blockCount, setBlockCount] = useState(500);
  
  const editor = useMemo(
    () =>
      createBlockNote({
        initialContent: generateBlocks(blockCount),
      }),
    [blockCount]
  );

  const { startIndex, endIndex, virtualRef } = useVirtualScroll(blockCount, {
    itemHeight: 40,
    overscan: 10,
  });

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ width: 300, padding: 20 }}>
        <h3>Stats</h3>
        <p>Total Blocks: {blockCount}</p>
        <p>Visible Range: {startIndex} - {endIndex}</p>
        <p>Rendered Blocks: {endIndex - startIndex}</p>
      </div>
      <div ref={virtualRef} style={{ flex: 1, overflow: "auto" }}>
        <BlockNoteView
          editor={editor}
          virtualScroll={{
            enabled: true,
          }}
        />
      </div>
    </div>
  );
}

function generateBlocks(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    type: "paragraph",
    content: `Block ${i + 1}: Sample content for testing virtual scroll.`,
  }));
}
```
