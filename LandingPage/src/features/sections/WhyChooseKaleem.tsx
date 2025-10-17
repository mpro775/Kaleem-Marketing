// src/components/landing/WhyChooseKaleem.tsx
import { useRef } from "react";
import {
  Box,
  Typography,
  ButtonBase,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useFeatureCarousel } from "../hooks/useFeatureCarousel";
import { FeatureCard } from "../ui/FeatureCard";
import { features } from "../data/featuresData";

export default function WhyChooseKaleem() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // على الموبايل نطفئ loop لتفادي ظهور الـ clones عند الأطراف
  const {
    emblaRef,
    scrollSnaps,
    selectedIndex,
    scrollTo,

  } = useFeatureCarousel({ loop: !isMobile });

  return (
    <Box
      ref={sectionRef}
      id="features"
      sx={{ my: 8, py: 6}}
      dir="rtl"
    >
      <Typography
        variant="h4"
        fontWeight="bold"
        align="center"
        color="primary.dark"
        mb={5}
      >
        لماذا كّليم؟
      </Typography>

      <Box
        className="embla"
        sx={{
          position: "relative",
          maxWidth: 1200,
          mx: "auto",
          // CSS variables مثل الديمو الرسمي
          "--slide-height": "19rem",
          "--slide-spacing": "1rem",
          // كارد واحد متوسط على الموبايل، شبكي على الأكبر
          "--slide-size": { xs: "86%", sm: "48%", md: "23.5%" },
        }}
      >
        {/* ✅ viewport مطابق لعينة Embla */}
        <Box
          className="embla__viewport"
          ref={emblaRef}
          sx={{ overflow: "hidden" }}
          dir="rtl"
        >
          {/* ✅ container */}
          <Box
            className="embla__container"
            sx={{
              display: "flex",
              touchAction: "pan-y pinch-zoom",
              // في RTL نستبدل margin-left بـ margin-inline-start (يتحول تلقائيًا)
              marginInlineStart: "calc(var(--slide-spacing) * -1)",
            }}
          >
            {features.map((feature, i) => (
              // ✅ slide
              <Box
                key={i}
                className="embla__slide"
                sx={{
                  transform: "translate3d(0,0,0)",
                  flex: "0 0 var(--slide-size)",
                  minWidth: 0,
                  paddingInlineStart: "var(--slide-spacing)",
                  // نوسّط محتوى الشريحة نفسها (الكارد) — هذا أهم شيء
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Box sx={{ width: "100%" }}>
                  <FeatureCard feature={feature} />
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

      
        {/* نقاط */}
        <Box
          sx={{ display: "flex", justifyContent: "center", gap: 1.5, mt: 4 }}
        >
          {scrollSnaps.map((_, i) => (
            <ButtonBase
              key={i}
              onClick={() => scrollTo(i)}
              sx={{
                width: i === selectedIndex ? 24 : 12,
                height: 12,
                borderRadius: 6,
                bgcolor:
                  i === selectedIndex ? "primary.main" : "action.selected",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
