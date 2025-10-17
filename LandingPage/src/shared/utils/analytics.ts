// Google Analytics 4 tracking utilities
// Replace G-XXXXXXXXXX with your actual GA4 measurement ID

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

export interface AnalyticsEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, any>;
}

export interface ConversionEvent {
  event_name: string;
  parameters?: Record<string, any>;
}

// Track custom events
export function trackEvent(event: AnalyticsEvent) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event.action, {
      event_category: event.category,
      event_label: event.label,
      value: event.value,
      ...event.custom_parameters,
    });
  } else {
    console.log('Analytics: Event tracked (gtag not available)', event);
  }
}

// Track conversions
export function trackConversion(event: ConversionEvent) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event.event_name, event.parameters);
  } else {
    console.log('Analytics: Conversion tracked (gtag not available)', event);
  }
}

// Track page views
export function trackPageView(page_path: string, page_title?: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', 'G-XXXXXXXXXX', {
      page_path,
      page_title,
    });
  }
}

// Track form submissions
export function trackFormSubmission(form_type: string, form_data?: Record<string, any>) {
  trackEvent({
    action: 'form_submit',
    category: 'engagement',
    label: form_type,
    custom_parameters: form_data,
  });
}

// Track waitlist signup
export function trackWaitlistSignup(user_data?: Record<string, any>) {
  trackConversion({
    event_name: 'waitlist_signup',
    parameters: {
      method: 'form',
      ...user_data,
    },
  });
}

// Track newsletter signup
export function trackNewsletterSignup(user_data?: Record<string, any>) {
  trackConversion({
    event_name: 'newsletter_signup',
    parameters: {
      method: 'form',
      ...user_data,
    },
  });
}

// Track contact form submission
export function trackContactForm(topic: string, has_error?: boolean) {
  trackEvent({
    action: 'contact_form_submit',
    category: 'engagement',
    label: topic,
    custom_parameters: {
      has_error: has_error || false,
    },
  });
}

// Track button clicks
export function trackButtonClick(button_name: string, section?: string) {
  trackEvent({
    action: 'button_click',
    category: 'engagement',
    label: button_name,
    custom_parameters: {
      section,
    },
  });
}

// Track feature interactions
export function trackFeatureInteraction(feature_name: string, action: string) {
  trackEvent({
    action,
    category: 'feature_interaction',
    label: feature_name,
  });
}

// Track scroll depth
export function trackScrollDepth(depth: number) {
  // Track at 25%, 50%, 75%, 90% scroll depths
  const milestones = [25, 50, 75, 90];
  milestones.forEach(milestone => {
    if (depth >= milestone && !hasTrackedScroll(milestone)) {
      trackEvent({
        action: 'scroll_depth',
        category: 'engagement',
        label: `${milestone}%`,
        value: milestone,
      });
      markScrollTracked(milestone);
    }
  });
}

// Helper functions for scroll tracking
function hasTrackedScroll(milestone: number): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(`scroll_${milestone}`) === 'true';
}

function markScrollTracked(milestone: number) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`scroll_${milestone}`, 'true');
  }
}

// Track time spent on page
let startTime = Date.now();
export function trackTimeOnPage() {
  if (typeof window !== 'undefined') {
    const timeSpent = Date.now() - startTime;
    trackEvent({
      action: 'time_on_page',
      category: 'engagement',
      value: Math.floor(timeSpent / 1000), // Convert to seconds
    });
  }
}

// Track outbound link clicks
export function trackOutboundLink(url: string, link_text?: string) {
  trackEvent({
    action: 'outbound_link_click',
    category: 'engagement',
    label: url,
    custom_parameters: {
      link_text,
    },
  });
}

// Track download events
export function trackDownload(file_name: string, file_type: string) {
  trackEvent({
    action: 'file_download',
    category: 'engagement',
    label: file_name,
    custom_parameters: {
      file_type,
    },
  });
}

// Track search queries
export function trackSearch(query: string, results_count?: number) {
  trackEvent({
    action: 'search',
    category: 'engagement',
    label: query,
    value: results_count,
  });
}

// Track error events
export function trackError(error_message: string, error_type: string, error_source?: string) {
  trackEvent({
    action: 'error',
    category: 'error',
    label: error_type,
    custom_parameters: {
      error_message,
      error_source,
    },
  });
}

// Track performance metrics
export function trackPerformance(metric_name: string, value: number) {
  trackEvent({
    action: 'performance_metric',
    category: 'performance',
    label: metric_name,
    value,
  });
}
