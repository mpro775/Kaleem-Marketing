import Home from './page/Home';
import AdminLogin from './page/AdminLogin';
import AdminDashboard from './page/AdminDashboard';
import { JSX, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { trackScrollDepth, trackTimeOnPage } from './shared/utils/analytics';
import { addResourceHints, optimizeFontLoading, registerServiceWorker } from './shared/utils/performance';
import PerformanceMonitor from './shared/components/PerformanceMonitor';

// Protected Route component for admin authentication
function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('admin_token');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

function App(): JSX.Element {
  useEffect(() => {
    // Add resource hints for better performance
    addResourceHints();

    // Optimize font loading
    optimizeFontLoading();

    // Register service worker for caching (in production)
    if (process.env.NODE_ENV === 'production') {
      registerServiceWorker();
    }

    // Track scroll depth
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.offsetHeight;
      const scrollPercent = Math.round((scrollTop / (docHeight - windowHeight)) * 100);

      trackScrollDepth(scrollPercent);
    };

    // Track time on page before user leaves
    const handleBeforeUnload = () => {
      trackTimeOnPage();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <PerformanceMonitor />
    </Router>
  );
}

export default App
