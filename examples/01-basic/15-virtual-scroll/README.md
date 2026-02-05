# Virtual Scroll Example

This example demonstrates the virtual scroll feature in BlockNote, which improves performance when dealing with large documents.

## Features

- **Automatic Activation**: Virtual scrolling automatically activates when the document contains more than the configured threshold of blocks (default: 100).
- **Configurable Buffer**: The overscan option allows you to render additional blocks above and below the visible area for smoother scrolling.
- **Performance**: Only visible blocks are fully rendered, significantly reducing DOM elements and improving performance.

## Usage

```typescript
import { useCreateBlockNote } from "@blocknote/react";
import { createVirtualScroll } from "@blocknote/core";

const editor = useCreateBlockNote({
  extensions: [
    createVirtualScroll({
      threshold: 100,  // Enable virtual scroll when block count exceeds 100
      overscan: 5,     // Render 5 extra blocks above and below the visible area
      blockHeight: 50, // Estimated height of each block in pixels
      debug: false,    // Enable debug logging
    }),
  ],
});
```

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `threshold` | number | 100 | The minimum number of blocks required to enable virtual scrolling |
| `overscan` | number | 5 | Number of blocks to render above and below the visible area |
| `blockHeight` | number | 50 | Estimated height of each block in pixels |
| `debug` | boolean | false | Enable debug logging to console |

## How It Works

1. The extension uses the Intersection Observer API to detect which blocks are visible in the viewport.
2. Blocks outside the visible area (plus the overscan buffer) are hidden and replaced with placeholder elements.
3. When scrolling, the visibility of blocks is updated dynamically.
4. The document structure and editing capabilities are fully preserved.

## Running the Example

```bash
npm install
npm run dev
```

Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`).
