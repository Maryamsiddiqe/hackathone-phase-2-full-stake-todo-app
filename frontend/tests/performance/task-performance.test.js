import { describe, it, expect, vi, beforeEach } from 'vitest';
import { performanceMonitor } from '@/lib/performance';

// Mock the API client for performance testing
vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn().mockResolvedValue({ data: { id: 1, title: 'Test', completed: false, user_id: 1 } }),
    put: vi.fn().mockResolvedValue({ data: { id: 1, title: 'Updated', completed: true, user_id: 1 } }),
    patch: vi.fn().mockResolvedValue({ data: { id: 1, completed: true, user_id: 1 } }),
    delete: vi.fn().mockResolvedValue({}),
  },
}));

describe('Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should measure function execution time', async () => {
    const slowFunction = async () => {
      // Simulate a slow operation
      await new Promise(resolve => setTimeout(resolve, 50));
      return 'completed';
    };

    const result = await performanceMonitor.measureFunction(slowFunction, 'slow-operation');

    expect(result).toBe('completed');
  });

  it('should handle multiple concurrent API requests efficiently', async () => {
    const { default: apiClient } = await import('@/lib/api');

    // Mock API calls to resolve quickly
    apiClient.get.mockResolvedValue({ data: { id: 1, title: 'Test Task', completed: false, user_id: 1 } });

    const startTime = performance.now();

    // Execute multiple concurrent requests
    const promises = Array.from({ length: 5 }, (_, i) =>
      apiClient.get(`/api/users/1/tasks/${i + 1}`)
    );

    const results = await Promise.all(promises);
    const endTime = performance.now();

    const duration = endTime - startTime;

    // Should complete in reasonable time (less than 500ms for 5 concurrent requests)
    expect(duration).toBeLessThan(500);
    expect(results).toHaveLength(5);
  });

  it('should demonstrate debounce functionality', async () => {
    const mockFn = vi.fn();
    const debouncedFn = await import('@/lib/performance').then(m => m.debounce(mockFn, 100));

    // Call the function multiple times quickly
    debouncedFn();
    debouncedFn();
    debouncedFn();

    // Wait for the debounce delay
    await new Promise(resolve => setTimeout(resolve, 150));

    // Should only have been called once
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should demonstrate throttle functionality', async () => {
    const mockFn = vi.fn();
    const throttledFn = await import('@/lib/performance').then(m => m.throttle(mockFn, 100));

    // Call the function multiple times within the throttle window
    throttledFn();
    throttledFn();
    throttledFn();

    // Wait for the throttle window to pass
    await new Promise(resolve => setTimeout(resolve, 150));

    // Call again after the window
    throttledFn();

    // Should have been called twice (once immediately, once after window)
    expect(mockFn).toHaveBeenCalledTimes(2);
  });

  it('should calculate virtual scroll parameters correctly', () => {
    const { calculateVirtualScroll } = await import('@/lib/performance');

    const result = calculateVirtualScroll(150, {
      itemHeight: 50,
      containerHeight: 300,
      totalCount: 100,
      overscan: 5
    });

    expect(result.visibleStartIndex).toBeGreaterThanOrEqual(0);
    expect(result.visibleEndIndex).toBeLessThanOrEqual(100);
    expect(result.totalHeight).toBe(5000); // 100 items * 50px height
  });

  it('should provide web vitals measurements', () => {
    const vitals = performanceMonitor.getWebVitals();

    // Should return an object with web vital properties
    expect(typeof vitals).toBe('object');
    expect(vitals).toHaveProperty('fcp'); // First Contentful Paint
    expect(vitals).toHaveProperty('lcp'); // Largest Contentful Paint
  });
});