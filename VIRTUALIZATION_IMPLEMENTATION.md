# BlockNote Virtualization Implementation

## Overview

This implementation adds virtualization support to BlockNote to improve performance when working with large documents (500+ blocks). The feature uses IntersectionObserver to detect which blocks are visible in the viewport and only renders those blocks, significantly reducing DOM size and improving performance.

## Problem Statement

When a document contains over 500 blocks, the editor becomes noticeably laggy because all blocks are rendered simultaneously, even when they're not in the viewport. This causes unnecessary performance overhead.

## Solution

The solution implements block-level virtualization using:
1. **IntersectionObserver API** - Detects when blocks enter/exit the viewport
2. **ProseMirror Extension** - Integrates virtualization into the editor architecture
3. **CSS-based visibility control** - Efficiently shows/hides blocks without re-rendering

## Implementation Details

### 1. Core Extension (`BlockVirtualization.ts`)

Location: `packages/core/src/extensions/BlockVirtualization/BlockVirtualization.ts`

This ProseMirror extension:
- Observes all `.bn-block` elements using IntersectionObserver
- Adds/removes CSS classes (`bn-block-visible`, `bn-block-hidden`) based on visibility
- Configurable root margin and threshold settings

```typescript
export const BlockVirtualizationExtension = Extension.create({
  name: "blockVirtualization",
  addOptions() {
    return {
      enabled: false,
      rootMargin: "200px",
      threshold: 0.1,
    };
  },
  // ... implementation
});
```

### 2. Editor Configuration (`BlockNoteEditor.ts`)

Location: `packages/core/src/editor/BlockNoteEditor.ts`

Added virtualization options to the editor configuration interface:

```typescript
export interface BlockNoteEditorOptions {
  virtualization?: {
    enabled?: boolean;
    rootMargin?: string;
    threshold?: number;
  };
}
```

### 3. Extension Registration (`extensions.ts`)

Location: `packages/core/src/editor/managers/ExtensionManager/extensions.ts`

The virtualization extension is registered when enabled:

```typescript
if (options.virtualization?.enabled) {
  extensions.push(
    BlockVirtualizationExtension.configure({
      enabled: true,
      rootMargin: options.virtualization.rootMargin || "200px",
      threshold: options.virtualization.threshold || 0.1,
    })
  );
}
```

### 4. CSS Styling (`styles.css`)

Location: `packages/react/src/editor/styles.css`

Added CSS classes for controlling block visibility:

```css
.bn-block-hidden {
  display: none;
}

.bn-block-visible {
  display: block;
}

.bn-block-outer[data-virtualization-enabled="true"] {
  transition: opacity 0.15s ease-in-out;
}
```

## Usage

### Basic Usage

```typescript
import { useCreateBlockNote } from "@blocknote/react";

const editor = useCreateBlockNote({
  virtualization: {
    enabled: true,
    rootMargin: "200px",
    threshold: 0.1,
  },
});
```

### Configuration Options

- **enabled** (boolean, default: `false`) - Enable or disable virtualization
- **rootMargin** (string, default: `"200px"`) - Margin around the viewport to pre-render blocks
- **threshold** (number, default: `0.1`) - Visibility threshold (0 to 1) for considering a block visible

## Demo

A comprehensive demo is available at `examples/virtualization-demo/` that demonstrates:
- Toggle virtualization on/off to compare performance
- Test with different block counts (100, 500, 1000, 2000)
- View initial render time metrics
- Performance tips and best practices

### Running the Demo

```bash
cd examples/virtualization-demo
pnpm install
pnpm run dev
```

## Performance Benefits

- **Reduced DOM size**: Only visible blocks are in the DOM
- **Faster rendering**: Fewer elements to render and update
- **Smoother scrolling**: Browser has less work to do during scroll
- **Lower memory usage**: Fewer DOM nodes and React components

## Technical Notes

- Uses IntersectionObserver for efficient viewport detection
- CSS-based visibility control avoids unnecessary re-renders
- Configurable root margin ensures smooth scrolling by pre-rendering nearby blocks
- Works with all block types and editor features
- No changes to existing behavior when disabled

## Browser Compatibility

Requires browser support for IntersectionObserver:
- Chrome 51+
- Firefox 55+
- Safari 12.1+
- Edge 15+

## Future Enhancements

Potential improvements:
- Adaptive root margin based on scroll speed
- Memory management for very large documents
- Performance metrics and analytics
- Advanced virtualization strategies (e.g., chunk-based rendering)
