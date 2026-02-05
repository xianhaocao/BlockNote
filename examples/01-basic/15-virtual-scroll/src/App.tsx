import "@blocknote/core/fonts/inter.css";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { createVirtualScroll } from "@blocknote/core";

export default function App() {
  // Creates a new editor instance with virtual scroll extension.
  const editor = useCreateBlockNote({
    extensions: [
      createVirtualScroll({
        threshold: 50, // 当块数量超过50时启用虚拟滚动
        overscan: 3, // 可视区域上下各多渲染3个块
        blockHeight: 50, // 每个块的预估高度
        debug: true, // 启用调试日志
      }),
    ],
    initialContent: generateLargeDocument(200), // 生成200个块的文档
  });

  return (
    <div style={{ height: "600px", overflow: "auto" }}>
      <BlockNoteView editor={editor} />
    </div>
  );
}

// 生成一个包含大量块的大文档
function generateLargeDocument(blockCount: number) {
  const blocks = [];

  // 添加标题
  blocks.push({
    type: "heading",
    props: { level: 1 },
    content: "虚拟滚动演示文档",
  });

  blocks.push({
    type: "paragraph",
    content: `这是一个包含 ${blockCount} 个块的文档，用于演示虚拟滚动功能。`,
  });

  // 生成大量段落块
  for (let i = 0; i < blockCount; i++) {
    blocks.push({
      type: "paragraph",
      content: `这是第 ${i + 1} 个段落块。虚拟滚动功能会在文档包含大量块时自动启用，只渲染可视区域内的块，从而显著提高性能。`,
    });

    // 每隔10个块添加一个标题
    if ((i + 1) % 10 === 0) {
      blocks.push({
        type: "heading",
        props: { level: 2 },
        content: `章节 ${Math.floor((i + 1) / 10)}`,
      });
    }
  }

  return blocks;
}
