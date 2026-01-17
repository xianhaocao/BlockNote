import { VirtualScrollManager } from './virtualScroll';

describe('VirtualScrollManager', () => {
  let manager: VirtualScrollManager;

  beforeEach(() => {
    manager = new VirtualScrollManager({ itemHeight: 40, overscan: 5 });
  });

  test('should initialize with default values', () => {
    expect(manager.getTotalItems()).toBe(0);
    expect(manager.getConfig()).toEqual({ itemHeight: 40, overscan: 5 });
  });

  test('should update total items', () => {
    manager.setTotalItems(100);
    expect(manager.getTotalItems()).toBe(100);
  });

  test('should calculate visible range without threshold', () => {
    manager.setTotalItems(100);
    const visibleRange = manager.getVisibleRange(0, 800);
    expect(visibleRange.startIndex).toBeGreaterThanOrEqual(0);
    expect(visibleRange.endIndex).toBeLessThanOrEqual(100);
  });

  test('should track measured heights', () => {
    manager.setHeight(0, 50);
    expect(manager.isHeightMeasured(0)).toBe(true);
    expect(manager.getHeight(0)).toBe(50);
  });

  test('should use estimated height when not measured', () => {
    expect(manager.isHeightMeasured(0)).toBe(false);
    expect(manager.getHeight(0)).toBe(40); // Default itemHeight
  });

  test('should clear height', () => {
    manager.setHeight(0, 50);
    manager.clearHeight(0);
    expect(manager.isHeightMeasured(0)).toBe(false);
  });

  test('should enable virtual scroll with threshold', () => {
    const managerWithThreshold = new VirtualScrollManager({ itemHeight: 40 }, 500);
    
    managerWithThreshold.setTotalItems(400);
    expect(managerWithThreshold.shouldEnableVirtualScroll()).toBe(false);
    
    managerWithThreshold.setTotalItems(600);
    expect(managerWithThreshold.shouldEnableVirtualScroll()).toBe(true);
  });

  test('should calculate correct total scroll height', () => {
    manager.setTotalItems(10);
    // All items use default height
    expect(manager.getTotalHeight()).toBe(10 * 40);
    
    // Override some heights
    manager.setHeight(0, 50);
    manager.setHeight(1, 60);
    expect(manager.getTotalHeight()).toBe(50 + 60 + 8 * 40);
  });

  test('should calculate correct scroll offset for index', () => {
    manager.setTotalItems(10);
    manager.setHeight(0, 50);
    manager.setHeight(1, 60);
    
    expect(manager.getScrollOffsetForIndex(0)).toBe(0);
    expect(manager.getScrollOffsetForIndex(1)).toBe(50);
    expect(manager.getScrollOffsetForIndex(2)).toBe(50 + 60);
  });

  test('should find correct index for scroll offset', () => {
    manager.setTotalItems(10);
    manager.setHeight(0, 50);
    manager.setHeight(1, 60);
    
    expect(manager.getIndexForScrollOffset(0)).toBe(0);
    expect(manager.getIndexForScrollOffset(50)).toBe(1);
    expect(manager.getIndexForScrollOffset(110)).toBe(2);
  });

  test('should recalculate heights from index', () => {
    manager.setTotalItems(10);
    manager.setHeight(0, 50);
    manager.setHeight(1, 60);
    manager.setHeight(2, 70);
    
    manager.recalculateHeightsFrom(1);
    
    expect(manager.isHeightMeasured(0)).toBe(true);
    expect(manager.isHeightMeasured(1)).toBe(false);
    expect(manager.isHeightMeasured(2)).toBe(false);
  });
});
