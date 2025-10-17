import React, { useState, useRef, useEffect } from 'react';
import { Box, Skeleton } from '@mui/material';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
  lazy?: boolean;
  placeholder?: string;
  blurDataURL?: string;
  priority?: boolean;
  quality?: number;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  style,
  lazy = true,
  placeholder,
  blurDataURL,
  priority = false,
  quality = 75,
  sizes,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(!lazy || priority);
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!lazy || priority || isInView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px', // Start loading 50px before the image comes into view
        threshold: 0.1,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [lazy, priority, isInView]);

  // Generate WebP source if not already WebP
  const webpSrc = src.endsWith('.webp') ? src : src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  const fallbackSrc = src;

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  if (hasError) {
    return (
      <Box
        ref={imgRef}
        className={className}
        style={{
          width,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          ...style,
        }}
      >
        <Box sx={{ textAlign: 'center', color: '#666' }}>
          <Box sx={{ fontSize: '2rem', mb: 1 }}>🖼️</Box>
          <Box variant="body2">فشل في تحميل الصورة</Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      ref={imgRef}
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Placeholder/Loading state */}
      {!isLoaded && (
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1,
          }}
        />
      )}

      {/* Blur placeholder for better UX */}
      {blurDataURL && !isLoaded && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: `url(${blurDataURL})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(10px)',
            transform: 'scale(1.1)', // Prevent blur edge artifacts
            zIndex: 0,
          }}
        />
      )}

      {/* Main image with WebP support */}
      {isInView && (
        <picture>
          {/* WebP source for modern browsers */}
          <source
            srcSet={`${webpSrc}?q=${quality}${sizes ? `&sizes=${sizes}` : ''}`}
            type="image/webp"
            sizes={sizes}
          />

          {/* Fallback for older browsers */}
          <img
            src={`${fallbackSrc}?q=${quality}`}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={handleLoad}
            onError={handleError}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'opacity 0.3s ease-in-out',
              opacity: isLoaded ? 1 : 0,
              position: 'relative',
              zIndex: 2,
            }}
          />
        </picture>
      )}
    </Box>
  );
}

// Hook for tracking image performance
export function useImagePerformance() {
  const [performance, setPerformance] = useState<{
    loaded: number;
    failed: number;
    totalSize: number;
  }>({
    loaded: 0,
    failed: 0,
    totalSize: 0,
  });

  const trackLoad = (size?: number) => {
    setPerformance(prev => ({
      ...prev,
      loaded: prev.loaded + 1,
      totalSize: prev.totalSize + (size || 0),
    }));
  };

  const trackError = () => {
    setPerformance(prev => ({
      ...prev,
      failed: prev.failed + 1,
    }));
  };

  return { performance, trackLoad, trackError };
}
