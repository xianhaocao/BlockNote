# BlockNote Virtualization Test Page

This is a test page for BlockNote's virtualization feature, which is designed to improve performance when working with large documents containing many blocks.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- pnpm (v8 or higher)

### Installation

1. Navigate to the test page directory:
```bash
cd /Users/xianhao/Desktop/remoteWork/project/swan0115/Alpha-L1/BlockNote/examples/virtualization-test
```

2. Install dependencies:
```bash
pnpm install --shamefully-hoist
```

3. Start the development server:
```bash
pnpm dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

The test page provides the following controls:

1. **Block Count Input**: Enter the number of blocks to add (default: 100)
2. **Virtualization Toggle**: Enable/disable the virtualization feature
3. **Add Blocks Button**: Add the specified number of blocks to the editor
4. **Clear All Blocks Button**: Remove all blocks from the editor
5. **Status Display**: Shows current block count and virtualization status

## Testing Performance

To test the virtualization feature:

1. Set a large block count (e.g., 1000 or 5000)
2. Disable virtualization (toggle off)
3. Click "Add Blocks" and observe the performance
4. Clear all blocks
5. Enable virtualization (toggle on)
6. Click "Add Blocks" again and compare the performance

With virtualization enabled, the editor should remain responsive even with thousands of blocks, as only the visible blocks are rendered.

## Troubleshooting

If you encounter issues:

1. Ensure dependencies are installed: `pnpm install --shamefully-hoist`
2. Clear node_modules and reinstall: `rm -rf node_modules && pnpm install --shamefully-hoist`
3. Check that you're using the correct Node.js version: `node --version`
4. Verify pnpm is installed: `pnpm --version`

## License

MPL-2.0
