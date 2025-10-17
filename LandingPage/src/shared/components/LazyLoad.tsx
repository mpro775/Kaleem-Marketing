import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { Box, Skeleton } from '@mui/material';

interface LazyLoadProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  threshold?: number;
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onVisible?: () => void;
}

export default function LazyLoad({
  children,
  fallback,
  rootMargin = '100px',
  threshold = 0.1,
  triggerOnce = true,
  className,
  style,
  onVisible,
}: LazyLoadProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce && !hasTriggered) {
            setHasTriggered(true);
            onVisible?.();
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        rootMargin,
        threshold,
      }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [rootMargin, threshold, triggerOnce, hasTriggered, onVisible]);

  const shouldShowContent = triggerOnce ? (isVisible || hasTriggered) : isVisible;

  return (
    <Box ref={ref} className={className} style={style}>
      {shouldShowContent ? (
        children
      ) : (
        fallback || (
          <Skeleton
            variant="rectangular"
            width="100%"
            height={200}
            sx={{
              borderRadius: 2,
            }}
          />
        )
      )}
    </Box>
  );
}

// Hook for lazy loading content with animation
export function useLazyLoadAnimation() {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setIsVisible(true);
          setHasAnimated(true);
        }
      },
      {
        rootMargin: '50px',
        threshold: 0.1,
      }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [hasAnimated]);

  return {
    ref,
    isVisible,
    hasAnimated,
  };
}

// Higher-order component for lazy loading sections
export function withLazyLoad<P extends object>(
  Component: React.ComponentType<P>,
  options: {
    fallback?: ReactNode;
    rootMargin?: string;
    threshold?: number;
  } = {}
) {
  const LazyComponent = (props: P) => (
    <LazyLoad {...options}>
      <Component {...props} />
    </LazyLoad>
  );

  LazyComponent.displayName = `withLazyLoad(${Component.displayName || Component.name})`;

  return LazyComponent;
}
