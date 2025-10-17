import {
  SEOHead,
  JsonLd,
  Navbar,
  HeroSection,
  HowItWorks,
  FeaturesSection,
  IntegrationsSection,
  StorefrontSection,
  ComparisonSection,
  FAQSection,
  Footer,
  WaitlistSection,
  NewsletterSection,
} from "../features";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import LazyLoad from "../shared/components/LazyLoad";

const SectionReveal = ({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.15 }}
    variants={{
      hidden: { opacity: 0, y: 28 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut", delay },
      },
    }}
  >
    {children}
  </motion.div>
);

const Home = () => {
  return (
    <Box dir="rtl">
      {/* هيدر SEO ثابت ومتّسق مع الدومين */}
      <SEOHead
        title="كليم — مساعد متاجر ذكي بالعربية | بوت ذكاء اصطناعي للتجارة الإلكترونية"
        description="كليم يساعد متاجرك على بيع وخدمة العملاء عبر الويب وواتساب وتيليجرام. تكامل مع Salla وZid وShopify وWooCommerce."
        canonical="https://kaleem-ai.com/"
        ogImage="https://kaleem-ai.com/og-image.jpg"
      />
      {/* JSON-LD للـ Organization/WebSite (مكوّن واحد فقط هنا لتجنب التكرار) */}
      <JsonLd
        type="WebSite"
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          url: "https://kaleem-ai.com",
          name: "كليم",
          inLanguage: "ar",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://kaleem-ai.com/search?q={query}",
            "query-input": "required name=query",
          },
        }}
      />

      <Navbar />

      

      <SectionReveal>
        <HeroSection />
      </SectionReveal>
      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <HowItWorks />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <FeaturesSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <IntegrationsSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <StorefrontSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <ComparisonSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <WaitlistSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <NewsletterSection />
        </SectionReveal>
      </LazyLoad>

      <LazyLoad rootMargin="50px">
        <SectionReveal>
          <FAQSection />
        </SectionReveal>
      </LazyLoad>

      <Footer />
    </Box>
  );
};

export default Home;
