export interface VirtualScrollConfig {
  itemHeight: number;
  overscan: number;
}

export interface VirtualScrollState {
  scrollTop: number;
  viewportHeight: number;
  startIndex: number;
  endIndex: number;
}

export interface BlockSizeInfo {
  index: number;
  height: number;
  top: number;
}

export class VirtualScrollManager {
  private itemHeights: Map<number, number> = new Map();
  private config: VirtualScrollConfig;
  private totalItems: number = 0;
  private estimatedHeights: Map<number, number> = new Map();
  private threshold: number = 0;

  constructor(config: VirtualScrollConfig, threshold: number = 0) {
    this.config = config;
    this.threshold = threshold;
  }

  public shouldEnableVirtualScroll(): boolean {
    if (this.threshold <= 0) {
      return true;
    }
    return this.totalItems >= this.threshold;
  }

  public setTotalItems(count: number): void {
    this.totalItems = count;
  }

  public setHeight(index: number, height: number): void {
    this.itemHeights.set(index, height);
    this.estimatedHeights.delete(index);
  }

  public setEstimatedHeight(index: number, height: number): void {
    if (!this.itemHeights.has(index)) {
      this.estimatedHeights.set(index, height);
    }
  }

  public getHeight(index: number): number {
    return this.itemHeights.get(index) ?? 
           this.estimatedHeights.get(index) ?? 
           this.config.itemHeight;
  }

  public getScrollOffsetForIndex(index: number): number {
    let top = 0;
    for (let i = 0; i < index; i++) {
      top += this.getHeight(i);
    }
    return top;
  }

  public isHeightMeasured(index: number): boolean {
    return this.itemHeights.has(index);
  }

  public clearHeight(index: number): void {
    this.itemHeights.delete(index);
  }

  public recalculateHeightsFrom(index: number): void {
    const heightsToRemove: number[] = [];
    this.itemHeights.forEach((_, key) => {
      if (key >= index) {
        heightsToRemove.push(key);
      }
    });
    heightsToRemove.forEach(key => this.itemHeights.delete(key));
  }

  public getTotalHeight(): number {
    let total = 0;
    for (let i = 0; i < this.totalItems; i++) {
      total += this.getItemHeight(i);
    }
    return total;
  }

  public getVisibleRange(
    scrollTop: number,
    viewportHeight: number
  ): { startIndex: number; endIndex: number } {
    let startIndex = 0;
    let currentTop = 0;

    while (startIndex < this.totalItems && currentTop < scrollTop) {
      currentTop += this.getHeight(startIndex);
      startIndex++;
    }

    startIndex = Math.max(0, startIndex - this.config.overscan);

    let endIndex = startIndex;
    currentTop = this.getScrollOffsetForIndex(startIndex);

    while (
      endIndex < this.totalItems &&
      currentTop < scrollTop + viewportHeight + this.config.overscan * this.config.itemHeight
    ) {
      currentTop += this.getHeight(endIndex);
      endIndex++;
    }

    endIndex = Math.min(this.totalItems, endIndex + this.config.overscan);

    return { startIndex, endIndex };
  }

  public getIndexForScrollOffset(scrollOffset: number): number {
    let currentOffset = 0;
    for (let i = 0; i < this.totalItems; i++) {
      const height = this.getHeight(i);
      if (scrollOffset < currentOffset + height) {
        return i;
      }
      currentOffset += height;
    }
    return Math.max(0, this.totalItems - 1);
  }

  public getTotalItems(): number {
    return this.totalItems;
  }

  public getConfig(): VirtualScrollConfig {
    return { ...this.config };
  }

  public reset(): void {
    this.itemHeights.clear();
    this.totalItems = 0;
  }
}

export function createVirtualScrollManager(
  config: Partial<VirtualScrollConfig> = {},
  threshold: number = 0
): VirtualScrollManager {
  const defaultConfig: VirtualScrollConfig = {
    itemHeight: 40,
    overscan: 5,
    ...config,
  };

  return new VirtualScrollManager(defaultConfig, threshold);
}
