// Performance optimization utilities

// Preload critical resources
export function preloadResource(href: string, as: string, type?: string) {
  if (typeof window !== 'undefined' && !document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    if (type) link.type = type;
    document.head.appendChild(link);
  }
}

// Prefetch non-critical resources
export function prefetchResource(href: string) {
  if (typeof window !== 'undefined' && !document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    document.head.appendChild(link);
  }
}

// Preconnect to external domains
export function preconnectToDomain(href: string) {
  if (typeof window !== 'undefined' && !document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    document.head.appendChild(link);
  }
}

// DNS prefetch for external domains
export function dnsPrefetch(domain: string) {
  if (typeof window !== 'undefined' && !document.querySelector(`link[href="//${domain}"]`)) {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = `//${domain}`;
    document.head.appendChild(link);
  }
}

// Optimize font loading
export function optimizeFontLoading() {
  if (typeof window !== 'undefined') {
    // Preconnect to Google Fonts
    preconnectToDomain('https://fonts.googleapis.com');
    preconnectToDomain('https://fonts.gstatic.com');

    // Preload critical fonts
    preloadResource('/fonts/cairo.woff2', 'font', 'font/woff2');
  }
}

// Critical CSS inlining (for above-the-fold content)
export function getCriticalCSS(): string {
  return `
    /* Critical CSS for above-the-fold content */
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: 'Cairo', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    }

    .hero-section {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Hide non-critical content initially */
    .lazy-content {
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .lazy-content.loaded {
      opacity: 1;
    }
  `;
}

// Resource hints for better performance
export function addResourceHints() {
  if (typeof window !== 'undefined') {
    // DNS prefetch for external services
    dnsPrefetch('www.google-analytics.com');
    dnsPrefetch('www.googletagmanager.com');
    dnsPrefetch('api.kaleem-ai.com');

    // Preconnect to critical services
    preconnectToDomain('https://fonts.googleapis.com');
    preconnectToDomain('https://fonts.gstatic.com');
  }
}

// Debounce function for performance
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate?: boolean
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };

    const callNow = immediate && !timeout;

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);

    if (callNow) func(...args);
  };
}

// Throttle function for scroll events
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Intersection Observer utilities
export function createIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options?: IntersectionObserverInit
): IntersectionObserver {
  return new IntersectionObserver(callback, {
    rootMargin: '50px',
    threshold: 0.1,
    ...options,
  });
}

// Performance monitoring utilities
export function measurePerformance(name: string, fn: () => void | Promise<void>) {
  const start = performance.now();

  const result = fn();

  if (result instanceof Promise) {
    return result.finally(() => {
      const end = performance.now();
      console.log(`${name} took ${end - start} milliseconds`);
    });
  } else {
    const end = performance.now();
    console.log(`${name} took ${end - start} milliseconds`);
  }
}

// Image optimization utilities
export function generateImageSizes(breakpoints: number[]): string {
  return breakpoints.map(bp => `(max-width: ${bp}px) ${bp}px`).join(', ');
}

export function generateImageSrcSet(
  baseSrc: string,
  sizes: number[],
  extension = 'jpg'
): string {
  return sizes
    .map(size => `${baseSrc}-${size}w.${extension} ${size}w`)
    .join(', ');
}

// Bundle analysis utilities (for development)
export function getBundleStats() {
  if (typeof window !== 'undefined' && (window as any).performance) {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    return {
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      totalLoadTime: navigation.loadEventEnd - navigation.navigationStart,
      dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
      tcpConnect: navigation.connectEnd - navigation.connectStart,
      request: navigation.responseStart - navigation.requestStart,
      response: navigation.responseEnd - navigation.responseStart,
    };
  }

  return null;
}

// Service worker registration for caching
export function registerServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }
}
