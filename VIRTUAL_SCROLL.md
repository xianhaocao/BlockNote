# BlockNote Virtual Scroll

BlockNote的虚拟滚动功能用于优化大型文档的渲染性能。当文档包含大量块时，只渲染可视区域内的块，从而减少DOM节点数量和内存占用。

## 功能特性

- **动态高度计算**: 自动测量每个块的实际高度
- **阈值机制**: 只有当块数量超过设定阈值时才启用虚拟滚动（默认500块）
- **选区保持**: 确保选中的块始终可见，不影响编辑器的正常使用
- **Overscan优化**: 渲染可视区域外额外的块，提升滚动流畅度
- **MutationObserver**: 自动检测DOM变化并更新高度缓存

## 安装

虚拟滚动功能已内置在BlockNote核心包中，无需额外安装。

## 使用方法

### 基本配置

```typescript
import { createEditor } from '@blocknote/core';
import { VirtualScroll } from '@blocknote/core';

const editor = createEditor({
  extensions: [
    VirtualScroll.configure({
      enabled: true,           // 是否启用虚拟滚动
      itemHeight: 40,         // 估计的块高度（像素）
      overscan: 5,            // 可视区域外渲染的块数量
      threshold: 500,         // 启用虚拟滚动的块数量阈值
    }),
  ],
});
```

### React组件中使用

```tsx
import { BlockNoteView } from '@blocknote/react';

function MyEditor() {
  const editor = createEditor({
    extensions: [
      VirtualScroll.configure({
        enabled: true,
        threshold: 300,
      }),
    ],
  });

  return <BlockNoteView editor={editor} />;
}
```

## API参考

### VirtualScrollOptions

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enabled` | `boolean` | `true` | 是否启用虚拟滚动 |
| `itemHeight` | `number` | `40` | 估计的块高度（用于初始计算） |
| `overscan` | `number` | `5` | 可视区域外额外渲染的块数量 |
| `threshold` | `number` | `500` | 启用虚拟滚动的最小块数量 |

### VirtualScrollManager

主要方法：

- `setTotalItems(count: number)`: 设置总块数量
- `setHeight(index: number, height: number)`: 设置指定索引块的高度
- `getHeight(index: number): number`: 获取指定索引块的高度
- `isHeightMeasured(index: number): boolean`: 检查指定索引的块高度是否已测量
- `clearHeight(index: number)`: 清除指定索引的块高度缓存
- `recalculateHeightsFrom(index: number)`: 从指定索引重新计算所有块的高度
- `getVisibleRange(scrollTop: number, viewportHeight: number)`: 计算可视块范围
- `shouldEnableVirtualScroll(): boolean`: 检查是否应该启用虚拟滚动
- `getTotalHeight(): number`: 获取文档总高度
- `getScrollOffsetForIndex(index: number): number`: 获取指定索引块的滚动偏移
- `getIndexForScrollOffset(scrollOffset: number): number`: 获取滚动偏移对应的块索引

## 性能优化建议

### 1. 调整阈值

根据你的应用场景调整`threshold`参数：
- 如果用户经常编辑大型文档，可以降低阈值（如300）
- 如果用户主要编辑小型文档，可以提高阈值（如1000）

### 2. 优化Overscan

- `overscan`值越大，滚动越流畅，但内存占用也越高
- 默认值5是一个比较平衡的选择
- 如果你的块高度比较均匀，可以适当减小overscan（如3）

### 3. 预估高度

如果知道块的大致高度，可以设置更准确的`itemHeight`：
```typescript
VirtualScroll.configure({
  itemHeight: 50, // 更准确的估计
});
```

## 工作原理

### 1. 装饰器机制

使用ProseMirror的Decoration API来控制块的显示/隐藏：
- 可视区域内的块：正常显示
- 可视区域外且未选中的块：`display: none`
- 选中的块：始终显示（即使在可视区域外）

### 2. 高度测量

通过MutationObserver监听DOM变化，实时测量每个块的实际高度并缓存：
- 首次渲染时测量高度
- 内容变化时重新测量
- 高度变化时更新缓存并重新计算可视范围

### 3. 可视范围计算

根据滚动位置和视口高度计算需要渲染的块范围：
```typescript
const visibleRange = manager.getVisibleRange(scrollTop, viewportHeight);
// visibleRange包含startIndex和endIndex
```

## 测试

项目包含完整的单元测试：

```bash
npm test -- virtualScroll.test.ts
```

测试覆盖了：
- 基本初始化
- 高度管理
- 阈值功能
- 可视范围计算
- 滚动偏移转换

## 已知限制

1. **嵌套块**：目前虚拟滚动主要针对顶层BlockContainer，复杂的嵌套结构可能需要额外优化
2. **动态内容**：块内容高度频繁变化时，可能需要重新计算高度（已通过MutationObserver自动处理）
3. **浏览器兼容性**：需要浏览器支持MutationObserver（所有现代浏览器都支持）

## 故障排查

### 问题：滚动时出现空白

**原因**：overscan值太小或itemHeight估计不准确

**解决**：
```typescript
VirtualScroll.configure({
  overscan: 10,    // 增大overscan
  itemHeight: 45,  // 更准确的估计
});
```

### 问题：选中的块不可见

**原因**：可能是选区处理逻辑问题

**解决**：确保在扩展中正确处理选区，参考VirtualScrollExtension.ts的实现

### 问题：性能没有明显提升

**原因**：块数量未达到阈值

**解决**：检查阈值设置或增加文档中的块数量

## 示例

查看`examples/virtual-scroll-test`目录获取完整的测试示例：

```bash
cd examples/virtual-scroll-test
npm install
npm run dev
```

示例应用支持：
- 动态调整块数量（10-2000）
- 开关虚拟滚动功能
- 实时显示可见节点数量
- 性能指标监控

## 贡献

欢迎提交Issue和Pull Request来改进虚拟滚动功能！
