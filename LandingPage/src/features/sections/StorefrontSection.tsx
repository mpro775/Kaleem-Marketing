// src/components/landing/StorefrontSection.tsx
import {
  Box,
  Container,
  Typography,
  Button,
  Chip,
  Divider,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ColorLensRoundedIcon from "@mui/icons-material/ColorLensRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import ChatRoundedIcon from "@mui/icons-material/ChatRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import { useStorefrontAnimation } from "../hooks/useStorefrontAnimation";
import { useRef, type RefObject } from "react";

// خلفية خفيفة
const Section = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingTop: theme.spacing(12),
  paddingBottom: theme.spacing(12),
  overflow: "hidden",
  background:
    theme.palette.mode === "dark"
      ? "radial-gradient(1200px 800px at 80% -10%, rgba(255,133,0,0.14), transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.02), transparent)"
      : "radial-gradient(1200px 800px at 80% -10%, rgba(255,133,0,0.12), transparent 50%), linear-gradient(180deg, #fff, #f8fafc)",
  "&::before": {
    content: '""',
    position: "absolute",
    inset: -2,
    background:
      "conic-gradient(from 180deg at 50% 50%, rgba(255,133,0,0.05), rgba(37,117,252,0.05), rgba(255,133,0,0.05))",
    filter: "blur(60px)",
    opacity: 0.5,
    pointerEvents: "none",
  },
}));

// كروت زجاجية
const GlassCard = styled(Box)(({ theme }) => ({
  backdropFilter: "blur(10px)",
  background:
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.04)"
      : "rgba(255,255,255,0.7)",
  border: `1px solid ${
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.08)"
      : "rgba(0,0,0,0.06)"
  }`,
  borderRadius: 16,
  boxShadow:
    theme.palette.mode === "dark"
      ? "0 10px 30px rgba(0,0,0,0.35)"
      : "0 20px 40px rgba(2,6,23,0.06)",
  transition: "transform .25s ease, box-shadow .25s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 18px 40px rgba(0,0,0,0.45)"
        : "0 30px 60px rgba(2,6,23,0.08)",
  },
}));

// حبات مختصرة
const Pill = styled(Box)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "8px 12px",
  borderRadius: 999,
  fontSize: 13,
  lineHeight: 1,
  border: `1px solid ${theme.palette.divider}`,
  background:
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.03)"
      : "rgba(255,255,255,0.9)",
}));

type FeatureItem = { icon: React.ElementType; text: string };
const featureDetails: FeatureItem[] = [
  { icon: ShoppingCartRoundedIcon, text: "سلة شراء وخطوات طلب مبسّطة" },
  { icon: LinkRoundedIcon, text: "رابط فوري *.kleem.store أو نطاقك المخصص" },
  { icon: ColorLensRoundedIcon, text: "هوية بصرية: شعار + ألوان + أزرار" },
  { icon: ChatRoundedIcon, text: "دردشة مدمجة بالمتجر تساعد  العميل  على الشراء عبر المحادثة" },
  { icon: ShieldRoundedIcon, text: "سياسات شحن/استبدال وصلاحيات آمنة" },
  { icon: SupportAgentRoundedIcon, text: "أسئلة شائعة وساعات عمل وروابط تواصل" },
];

export default function StorefrontSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useStorefrontAnimation(sectionRef as RefObject<HTMLElement>);

  const scrollToWaitlist = () =>
    document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" });

  return (
    <Section ref={sectionRef} id="storefront" dir="rtl">
      <Container maxWidth="lg" sx={{ px: 2 }}>
        {/* العنوان */}
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <Chip label="ميزة أساسية" />
          <Typography
            className="storefront-title"
            variant="h3"
            sx={{ mt: 1.5, mb: 1, fontWeight: 800, letterSpacing: 0 }}
          >
            متجر كّليم 
          </Typography>
          <Typography
            variant="subtitle1"
            className="storefront-subtitle"
            color="text.secondary"
            sx={{ maxWidth: 900, mx: "auto" }}
          >
            ما عندك متجر؟ كّليم يجهّز لك متجرًا أنيقًا خلال دقائق—أضف المنتجات وحدّد الهوية
            البصرية، واحصل على رابطك الخاص وابدا بالبيع  .
          </Typography>

          {/* CTA واحد فقط → Waitlist */}
          <Box
            sx={{
              display: "inline-flex",
              gap: 1.5,
              mt: 3,
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<RocketLaunchRoundedIcon />}
              onClick={scrollToWaitlist}
            >
              احجز متجرك الآن
            </Button>
          </Box>
        </Box>

        {/* صف علوي: لماذا + ماذا ستحصل عليه (بدون معاينة/سكرين شوت) */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2.5,
            alignItems: "stretch",
            mb: 3,
          }}
        >
          {/* لماذا المتجر المصغّر؟ */}
          <GlassCard
            className="storefront-main-card"
            sx={{ flex: "1 1 360px", minWidth: 0, p: { xs: 3, md: 4 } }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              لماذا المتجر؟
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2, lineHeight: 1.9 }}>
              للانطلاق السريع وعرض المنتجات للعملاء بدون إعدادات تقنية معقّدة. وبدء البيع بسهولة.
            </Typography>

            <Divider sx={{ my: 2 }} />

            {/* شارات مختصرة */}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
              <Pill>
                <RocketLaunchRoundedIcon fontSize="small" />
                جاهز خلال دقائق
              </Pill>
              <Pill>
                <ShoppingCartRoundedIcon fontSize="small" />
                سلة خاصة
              </Pill>
              <Pill>
                <LinkRoundedIcon fontSize="small" />
                نطاق مخصّص أو *.kaleem.store
              </Pill>
              <Pill>
                <ChatRoundedIcon fontSize="small" />
محادثة مدمجة              </Pill>
            </Box>
          </GlassCard>

          {/* ماذا ستحصل عليه؟ */}
          <GlassCard
            className="storefront-main-card"
            sx={{ flex: "1 1 360px", minWidth: 0, p: { xs: 3, md: 4 } }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              ماذا ستحصل عليه؟
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
              {featureDetails.map(({ icon: IconCmp, text }) => (
                <Box
                  className="feature-detail-item"
                  key={text}
                  sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
                >
                  <CheckCircleRoundedIcon sx={{ color: "success.main", fontSize: 22 }} />
                  <IconCmp sx={{ opacity: 0.85, fontSize: 20 }} />
                  <Typography variant="body1">{text}</Typography>
                </Box>
              ))}
            </Box>
          </GlassCard>
        </Box>

        {/* كرت كيف يعمل (صغير وواضح) */}
        <GlassCard className="storefront-how-it-works" sx={{ p: { xs: 3, md: 4 }, mt: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
            كيف يعمل المتجر؟
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2, lineHeight: 1.9 }}>
            1) فعّل متجر كّليم من اللوحة. <br />
            2) أضف المنتجات (الاسم، الصور، السعر، المخزون). <br />
            3) اختر الهوية (الألوان/الشعار) وسياساتك وساعات العمل. <br />
            4) احصل على رابطك الفوري. <br />
          </Typography>

    
        </GlassCard>
      </Container>
    </Section>
  );
}
