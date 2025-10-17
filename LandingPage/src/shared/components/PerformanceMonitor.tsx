import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Chip, LinearProgress } from '@mui/material';
import { useImagePerformance } from './OptimizedImage';

interface PerformanceMetrics {
  lcp?: number;
  fid?: number;
  cls?: number;
  fcp?: number;
  ttfb?: number;
  images: {
    loaded: number;
    failed: number;
    totalSize: number;
  };
}

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    images: {
      loaded: 0,
      failed: 0,
      totalSize: 0,
    },
  });

  const [isVisible, setIsVisible] = useState(false);
  const { performance: imagePerformance } = useImagePerformance();

  useEffect(() => {
    // Web Vitals monitoring
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'largest-contentful-paint') {
          setMetrics(prev => ({ ...prev, lcp: entry.startTime }));
        } else if (entry.entryType === 'first-input') {
          setMetrics(prev => ({ ...prev, fid: (entry as any).processingStart - entry.startTime }));
        } else if (entry.entryType === 'layout-shift') {
          if (!(entry as any).hadRecentInput) {
            setMetrics(prev => ({ ...prev, cls: (prev.cls || 0) + (entry as any).value }));
          }
        } else if (entry.entryType === 'paint') {
          if (entry.name === 'first-contentful-paint') {
            setMetrics(prev => ({ ...prev, fcp: entry.startTime }));
          }
        } else if (entry.entryType === 'navigation') {
          setMetrics(prev => ({ ...prev, ttfb: (entry as any).responseStart - (entry as any).requestStart }));
        }
      }
    });

    observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift', 'paint', 'navigation'] });

    // Image performance tracking
    setMetrics(prev => ({ ...prev, images: imagePerformance }));

    return () => observer.disconnect();
  }, [imagePerformance]);

  // Don't show in production
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  const formatTime = (time: number | undefined) => {
    if (!time) return 'N/A';
    return `${Math.round(time)}ms`;
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const getScoreColor = (value: number | undefined, thresholds: { good: number; poor: number }) => {
    if (!value) return 'default';
    if (value <= thresholds.good) return 'success';
    if (value <= thresholds.poor) return 'warning';
    return 'error';
  };

  const getScoreLabel = (value: number | undefined, unit: string) => {
    if (!value) return 'N/A';
    return `${Math.round(value)}${unit}`;
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 9999,
        maxWidth: 300,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 2,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          color: 'white',
          fontSize: '0.75rem',
        }}
      >
        <Typography variant="h6" gutterBottom sx={{ color: 'white', fontSize: '0.875rem' }}>
          Performance Monitor
        </Typography>

        {/* Core Web Vitals */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ color: 'white' }}>
            Core Web Vitals
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Chip
              label={`LCP: ${getScoreLabel(metrics.lcp, 'ms')}`}
              size="small"
              color={getScoreColor(metrics.lcp, { good: 2500, poor: 4000 })}
            />
            <Chip
              label={`FID: ${getScoreLabel(metrics.fid, 'ms')}`}
              size="small"
              color={getScoreColor(metrics.fid, { good: 100, poor: 300 })}
            />
            <Chip
              label={`CLS: ${getScoreLabel(metrics.cls, '')}`}
              size="small"
              color={getScoreColor(metrics.cls, { good: 0.1, poor: 0.25 })}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label={`FCP: ${getScoreLabel(metrics.fcp, 'ms')}`}
              size="small"
              color={getScoreColor(metrics.fcp, { good: 1800, poor: 3000 })}
            />
            <Chip
              label={`TTFB: ${getScoreLabel(metrics.ttfb, 'ms')}`}
              size="small"
              color={getScoreColor(metrics.ttfb, { good: 800, poor: 1800 })}
            />
          </Box>
        </Box>

        {/* Images */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ color: 'white' }}>
            Images
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label={`${metrics.images.loaded} loaded`}
              size="small"
              color={metrics.images.failed > 0 ? 'warning' : 'success'}
            />
            <Chip
              label={`${metrics.images.failed} failed`}
              size="small"
              color={metrics.images.failed > 0 ? 'error' : 'success'}
            />
            <Chip
              label={formatBytes(metrics.images.totalSize)}
              size="small"
              color="default"
            />
          </Box>
        </Box>

        {/* Progress indicators */}
        {metrics.lcp && (
          <Box sx={{ mb: 1 }}>
            <Typography variant="caption" sx={{ color: 'white' }}>
              LCP Progress
            </Typography>
            <LinearProgress
              variant="determinate"
              value={Math.min((metrics.lcp / 4000) * 100, 100)}
              sx={{
                height: 4,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: metrics.lcp <= 2500 ? '#4caf50' : metrics.lcp <= 4000 ? '#ff9800' : '#f44336',
                },
              }}
            />
          </Box>
        )}

        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          Development only - Remove in production
        </Typography>
      </Paper>
    </Box>
  );
}
