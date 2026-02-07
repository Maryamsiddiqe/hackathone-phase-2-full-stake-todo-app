// Performance optimization utilities for the frontend

/**
 * Debounce function to limit the rate at which a function can fire
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Throttle function to ensure a function is called at most once per specified interval
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Memoize function to cache expensive calculations
 */
export const memoize = <T extends (...args: any[]) => any>(func: T): T => {
  const cache = new Map<string, ReturnType<T>>();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }

    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
};

/**
 * Lazy load images with intersection observer
 */
export const lazyLoadImage = (imgElement: HTMLImageElement) => {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          img.src = img.dataset.src || '';
          img.classList.remove('lazy');
          imageObserver.unobserve(img);
        }
      });
    });

    imageObserver.observe(imgElement);
  } else {
    // Fallback for older browsers
    const img = imgElement;
    img.src = img.dataset.src || '';
  }
};

/**
 * Virtual scrolling helper for large lists
 */
export interface VirtualScrollOptions {
  itemHeight: number;
  containerHeight: number;
  totalCount: number;
  overscan?: number;
}

export interface VirtualScrollResult {
  visibleStartIndex: number;
  visibleEndIndex: number;
  offset: number;
  totalHeight: number;
}

export const calculateVirtualScroll = (
  scrollTop: number,
  options: VirtualScrollOptions
): VirtualScrollResult => {
  const { itemHeight, containerHeight, totalCount, overscan = 5 } = options;

  const visibleStartIndex = Math.floor(scrollTop / itemHeight);
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const visibleEndIndex = Math.min(
    visibleStartIndex + visibleCount + overscan,
    totalCount
  );

  const paddedStartIndex = Math.max(0, visibleStartIndex - overscan);
  const offset = paddedStartIndex * itemHeight;

  return {
    visibleStartIndex: paddedStartIndex,
    visibleEndIndex,
    offset,
    totalHeight: totalCount * itemHeight,
  };
};

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private marks: Map<string, number> = new Map();

  /**
   * Mark a performance measurement point
   */
  mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  /**
   * Measure the time between two marks
   */
  measure(startMark: string, endMark: string, description?: string): number {
    const startTime = this.marks.get(startMark);
    const endTime = this.marks.get(endMark);

    if (startTime === undefined || endTime === undefined) {
      console.warn(`Marks ${startMark} or ${endMark} not found`);
      return 0;
    }

    const duration = endTime - startTime;
    console.log(`${description ? `${description}: ` : ''}${duration.toFixed(2)}ms`);
    return duration;
  }

  /**
   * Measure function execution time
   */
  async measureFunction<T>(fn: () => Promise<T> | T, description: string): Promise<T> {
    this.mark(`${description}_start`);
    try {
      const result = await Promise.resolve(fn());
      this.mark(`${description}_end`);
      this.measure(`${description}_start`, `${description}_end`, description);
      return result;
    } catch (error) {
      this.mark(`${description}_end`);
      this.measure(`${description}_start`, `${description}_end`, description);
      throw error;
    }
  }

  /**
   * Get web vitals measurements
   */
  getWebVitals(): {
    lcp?: number;
    cls?: number;
    fcp?: number;
    fid?: number;
    ttfb?: number;
  } {
    // This would typically integrate with the Web Vitals API
    // For now, return placeholders
    return {
      lcp: performance.getEntriesByType('largest-contentful-paint')[0]?.startTime,
      cls: performance.getEntriesByType('layout-shift')?.reduce((sum, entry) => sum + entry.value, 0),
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      fid: performance.getEntriesByType('first-input')[0]?.processingStart,
      ttfb: performance.getEntriesByType('navigation')[0]?.responseStart,
    };
  }
}

export const performanceMonitor = new PerformanceMonitor();