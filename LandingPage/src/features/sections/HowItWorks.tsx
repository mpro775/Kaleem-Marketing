import {
  Box,
  Typography,
  Avatar,
  useTheme,
  useMediaQuery,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { styled, alpha } from "@mui/material/styles";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import StorefrontIcon from "@mui/icons-material/Storefront";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import ShareIcon from "@mui/icons-material/Share";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useStepsAnimation } from "../hooks/useStepsAnimation";
import { useRef, type RefObject, useState, useMemo } from "react";

type OnboardingMode = "existing" | "mini"; // existing = لديه متجر / mini = متجر كّليم المصغّر

const getSteps = (mode: OnboardingMode) => {
  return [
    {
      title: "سجّل وابدأ",
      icon: <PersonAddAltIcon sx={{ fontSize: 32 }} />,
      description:
        "أنشئ حسابك بخطوة واحدة لتحصل على وصول مباشر إلى لوحة تحكم كّليم.",
      duration: "١ دقيقة",
    },
    mode === "existing"
      ? {
          title: "اربط متجرك",
          icon: <StorefrontIcon sx={{ fontSize: 32 }} />,
          description:
            "تكامل فوري مع سلة، زد، Shopify أو WooCommerce لقراءة المنتجات والسياسات تلقائيًا.",
          duration: "٥ دقائق",
        }
      : {
          title: "أنشئ متجر كّليم المصغّر",
          icon: <StorefrontIcon sx={{ fontSize: 32 }} />,
          description:
            "اختر الهوية البصرية، اسم المتجر، رابطك المخصص، وأضف أول منتج خلال دقائق.",
          duration: "٥ دقائق",
        },
    mode === "existing"
      ? {
          title: "أكمل بيانات المتجر",
          icon: <SmartToyIcon sx={{ fontSize: 32 }} />,
          description:
            "أدخل/حدّث السياسات، مناطق ورسوم الشحن، قنوات التواصل، والأسئلة الشائعة ليُجيب كّليم بدقة.",
          duration: "٧–١٠ دقائق",
        }
      : {
          title: "اضبط البيانات الأساسية",
          icon: <SmartToyIcon sx={{ fontSize: 32 }} />,
          description:
            "أضف المنتجات والأسعار والمخزون، فعّل الدفع والشحن، وأدرج الأسئلة الشائعة وسياساتك.",
          duration: "٧–١٠ دقائق",
        },
    {
      title: "فعّل القنوات وابدأ البيع",
      icon: <ShareIcon sx={{ fontSize: 32 }} />,
      description:
        "بنقرة واحدة فعّل كّليم على واتساب، تيليجرام، ودردشة الموقع. من الآن يتولى المحادثات ويزيد التحويل تلقائيًا.",
      duration: "٣ دقائق",
    },
  ];
};

// خط الربط الأفقي (ديسكتوب)
const ConnectorLine = styled(Box)(({ theme }) => ({
  position: "absolute",
  height: 4,
  background: `linear-gradient(90deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
  top: "50%",
  left: "100%",
  right: "-10%",
  transform: "translateY(-50%)",
  borderRadius: 2,
  zIndex: 1,
  "&::after": {
    content: '""',
    position: "absolute",
    right: -8,
    top: "50%",
    transform: "translateY(-50%)",
    width: 0,
    height: 0,
    borderLeft: `8px solid ${theme.palette.primary.dark}`,
    borderTop: "6px solid transparent",
    borderBottom: "6px solid transparent",
  },
  [theme.breakpoints.down("md")]: { display: "none" },
}));

// خط الربط العمودي (موبايل)
const VerticalConnector = styled(Box)(({ theme }) => ({
  position: "absolute",
  width: 4,
  height: 60,
  background: `linear-gradient(180deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
  left: "50%",
  bottom: -60,
  transform: "translateX(-50%)",
  borderRadius: 2,
  zIndex: 1,
  "&::after": {
    content: '""',
    position: "absolute",
    bottom: -8,
    left: "50%",
    transform: "translateX(-50%)",
    width: 0,
    height: 0,
    borderTop: `8px solid ${theme.palette.primary.dark}`,
    borderLeft: "6px solid transparent",
    borderRight: "6px solid transparent",
  },
  [theme.breakpoints.up("md")]: { display: "none" },
}));

// صندوق الخطوة
const StepBox = styled(Box)(({ theme }) => ({
  position: "relative",
  background: "#fff",
  borderRadius: 20,
  padding: theme.spacing(4),
  textAlign: "center",
  border: "2px solid transparent",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  cursor: "pointer",
  // ظهور أولي قبل الأنيميشن
  opacity: 1,
  transform: "translateY(0) scale(1)",
  boxShadow: `0 12px 36px ${alpha(theme.palette.primary.main, 0.08)}`,
  "&:hover": {
    transform: "translateY(-8px)",
    boxShadow: `0 16px 48px ${alpha(theme.palette.primary.main, 0.18)}`,
    border: `2px solid ${theme.palette.primary.dark}`,
    "& .step-number": {
      background: theme.palette.primary.dark,
      color: "#fff",
      transform: "scale(1.1)",
    },
    "& .step-icon": {
      transform: "scale(1.06) rotate(3deg)",
    },
  },
  [theme.breakpoints.down("md")]: {
    marginBottom: theme.spacing(8),
  },
}));

// رقم الخطوة
const StepNumber = styled(Box)(({ theme }) => ({
  position: "absolute",
  top: -15,
  right: -15,
  width: 40,
  height: 40,
  borderRadius: "50%",
  border: `3px solid ${theme.palette.primary.dark}`,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 18,
  fontWeight: 700,
  color: theme.palette.primary.dark,
  transition: "all 0.3s ease",
  zIndex: 2,
}));

// أيقونة الخطوة
const StepIcon = styled(Avatar)(({ theme }) => ({
  background: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
  width: 80,
  height: 80,
  margin: "0 auto 20px",
  transition: "all 0.3s ease",
  "& svg": { color: "#fff" },
}));

// شارة المدة
const DurationBadge = styled(Box)(() => ({
  display: "inline-block",
  background: "linear-gradient(90deg, #E8F5E8 0%, #F0F8F0 100%)",
  color: "#2E7D32",
  padding: "6px 16px",
  borderRadius: 20,
  fontSize: 14,
  fontWeight: 600,
  marginTop: 12,
  border: "1px solid #81C784",
}));

type Props = { mode?: OnboardingMode };

export default function HowItWorksStepsSection({ mode: initialMode = "existing" }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<OnboardingMode>(initialMode);

  useStepsAnimation(sectionRef as RefObject<HTMLDivElement>);

  const steps = useMemo(() => getSteps(mode), [mode]);

  return (
    <Box
      ref={sectionRef}
      id="how-it-works"
      sx={{
        p: { xs: 3, md: 6 },
        my: 6,
        maxWidth: 1400,
        mx: "auto",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* العنوان الرئيسي */}
      <Box textAlign="center" mb={6}>
        <Typography
          className="steps-title"
          component="h2"
          variant="h3"
          fontWeight={800}
          mb={2}
          sx={{
            background: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontSize: { xs: "2rem", md: "2.5rem" },
          }}
        >
          كيف يعمل كّليم في ٤ خطوات سهلة؟
        </Typography>
        <Typography
          className="steps-subtitle"
          variant="h6"
          color="#666"
          fontWeight={400}
          sx={{ maxWidth: 600, mx: "auto" }}
        >
          من التسجيل إلى التشغيل خلال أقل من ٢٠ دقيقة
        </Typography>
      </Box>

      {/* سويتش الوضع */}
      <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
        <ToggleButtonGroup
          exclusive
          value={mode}
          onChange={(_, v) => v && setMode(v)}
          color="primary"
          size="small"
          sx={{
            "& .MuiToggleButton-root": {
              px: 3,
              py: 1,
              fontSize: { xs: "0.875rem", md: "1rem" },
              fontWeight: 600,
            },
          }}
        >
          <ToggleButton value="existing">عندي متجر قائم</ToggleButton>
          <ToggleButton value="mini">بدون متجر </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* الخطوات */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: 0, md: 4 },
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          mb: 4,
        }}
      >
        {steps.map((step, idx) => (
          <Box
            className="step-box-item"
            key={`${step.title}-${idx}`}
            sx={{
              flex: 1,
              minWidth: { xs: "100%", md: 280 },
              maxWidth: { xs: "100%", md: 320 },
              position: "relative",
            }}
          >
            <StepBox
              className="step-box-animated"
              sx={{
                [theme.breakpoints.down("md")]: {
                  padding: theme.spacing(2.5),
                  marginBottom: theme.spacing(4),
                },
                [theme.breakpoints.down("sm")]: {
                  padding: theme.spacing(2),
                  marginBottom: theme.spacing(3),
                },
              }}
            >
              <StepNumber className="step-number">{idx + 1}</StepNumber>

              <StepIcon className="step-icon" variant="circular">
                {step.icon}
              </StepIcon>

              <Typography
                variant="h5"
                fontWeight={700}
                sx={{
                  color: theme.palette.primary.dark,
                  mb: 2,
                  fontSize: { xs: "1.3rem", md: "1.5rem" },
                }}
              >
                {step.title}
              </Typography>

              <Typography
                variant="body1"
                color="#555"
                sx={{ lineHeight: 1.7, fontSize: "1rem", mb: 2 }}
              >
                {step.description}
              </Typography>

              <DurationBadge>
                <CheckCircleIcon sx={{ fontSize: 16, mr: 1, verticalAlign: "middle" }} />
                {step.duration}
              </DurationBadge>

              {!isMobile && idx < steps.length - 1 && (
                <ConnectorLine className="connector-line" />
              )}
              {isMobile && idx < steps.length - 1 && (
                <VerticalConnector className="connector-line" />
              )}
            </StepBox>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
