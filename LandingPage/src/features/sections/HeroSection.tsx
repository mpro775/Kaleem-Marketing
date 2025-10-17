// HeroSection.tsx (Teaser-Only)
import React, { useEffect, useRef, type RefObject } from "react";
import { Box, Container, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material";
import { gsap } from "gsap";
import bgShape from "../../assets/Vector.png";
import bgShape2 from "../../assets/Vector2.png";
import KaleemLogoGsap from "./KaleemLogoGsap";
import { useStaggeredAnimation } from "../hooks/useStaggeredAnimation";
import StarBorder from "../ui/StarBorder";
import OptimizedImage from "../../shared/components/OptimizedImage";

const AnimatedWords: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(" ").map((word, i) => (
      <span key={i} style={{ display: "inline-block", marginRight: "0.5em" }}>
        {word}
      </span>
    ))}
  </>
);

const HeroSection: React.FC = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  const isMdUp = useMediaQuery(theme.breakpoints.up("md"));

  const h2Ref = useRef<HTMLHeadingElement>(null);
  const pRef = useRef<HTMLParagraphElement>(null);
  useStaggeredAnimation(h2Ref as RefObject<HTMLElement>, 0.5);
  useStaggeredAnimation(pRef as RefObject<HTMLElement>, 1.0);

  useEffect(() => {
    gsap.fromTo(
      ".hero-button",
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.7, delay: 1.4, ease: "back.out(1.7)" }
    );
  }, []);

  const scrollToWaitlist = () =>
    document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" });

  return (
    <Box
      id="hero"
      sx={{
        position: "relative",
        backgroundColor: "#fff",
        py: { xs: 4, sm: 6, md: 12 },
        overflow: "hidden",
        minHeight: { xs: "auto", md: "100vh" },
        maxWidth: "100vw",
        width: "100%",
      }}
    >
      {/* زخارف الخلفية */}
      <OptimizedImage
        src={bgShape}
        alt="خلفية زخرفية"
        width={{ xs: 140, sm: 200, md: 320 }}
        height={{ xs: 140, sm: 200, md: 320 }}
        style={{
          position: "absolute",
          top: { xs: -60, md: -80 },
          left: { xs: -60, md: -80 },
          zIndex: 0,
          pointerEvents: "none",
          userSelect: "none",
        }}
        lazy={false}
        priority={true}
        sizes="(max-width: 600px) 140px, (max-width: 900px) 200px, 320px"
      />
      <OptimizedImage
        src={bgShape}
        alt="خلفية زخرفية"
        width={{ xs: 180, sm: 260, md: 420 }}
        height={{ xs: 180, sm: 260, md: 420 }}
        style={{
          position: "absolute",
          bottom: { xs: -80, md: -100 },
          right: { xs: -60, md: -100 },
          zIndex: 0,
          pointerEvents: "none",
          userSelect: "none",
          transform: "rotate(180deg)",
        }}
        lazy={false}
        priority={true}
        sizes="(max-width: 600px) 180px, (max-width: 900px) 260px, 420px"
      />
      <OptimizedImage
        src={bgShape2}
        alt="زخرفة مربع حوار"
        width={{ xs: 56, sm: 72, md: 90 }}
        height={{ xs: 56, sm: 72, md: 90 }}
        style={{
          position: "absolute",
          top: { xs: "24%", md: "30%" },
          left: { xs: "12%", md: "20%" },
          zIndex: 0,
          pointerEvents: "none",
          userSelect: "none",
          transform: "rotate(15deg)",
        }}
        lazy={false}
        priority={true}
        sizes="(max-width: 600px) 56px, (max-width: 900px) 72px, 90px"
      />
      <OptimizedImage
        src={bgShape}
        alt="زخرفة مربع حوار"
        width={{ xs: 80, sm: 100, md: 130 }}
        height={{ xs: 80, sm: 100, md: 130 }}
        style={{
          position: "absolute",
          bottom: "25%",
          right: "15%",
          opacity: 0.16,
          zIndex: 0,
          pointerEvents: "none",
          userSelect: "none",
          transform: "rotate(-10deg)",
        }}
        lazy={false}
        priority={true}
        sizes="(max-width: 600px) 80px, (max-width: 900px) 100px, 130px"
      />

      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 2 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.1fr 0.9fr" },
            gap: { xs: 4, sm: 6, md: 8 },
            alignItems: "center",
            minHeight: { xs: "auto", md: "70vh" },
            textAlign: { xs: "center", md: "left" },
          }}
        >
          {/* النص */}
          <Box>
            <Typography
              ref={h2Ref}
              variant={isMdUp ? "h2" : "h3"}
              component="h1"
              sx={{
                fontWeight: "bold",
                color: "#563fa6",
                textAlign: { xs: "center", md: "left" },
                fontSize: { xs: "2rem", sm: "2.4rem", md: "2.4rem" },
                lineHeight: { xs: 1.25, md: 1.3 },
              }}
            >
              <AnimatedWords text="كّليم — مساعدك الذكي لتجارتك" />
            </Typography>

            <Typography
              ref={pRef}
              variant="h6"
              color="text.secondary"
              sx={{
                my: 3,
                maxWidth: { xs: "100%", sm: 560 },
                mx: { xs: "auto", md: 0 },
                textAlign: { xs: "center", md: "left" },
                fontSize: { xs: "1rem", sm: "1.06rem", md: "1.1rem" },
              }}
            >
              كّليم هو شريكك الذكي في التجارة، يرد على عملاءك خلال ثوانٍ، يفهم منتجاتك وسياساتك، ويحوّل المحادثات إلى مبيعات حقيقية. سواءً كان عندك متجر إلكتروني قائم أو تفكر تبدأ من الصفر، كّليم يسهّلها عليك:
            </Typography>

            {/* نقاط سريعة بدل قسم ميزات كامل */}
            <Box
              sx={{
                display: "grid",
                gap: 1,
                color: "text.secondary",
                textAlign: { xs: "left", md: "left" },
                fontSize: { xs: ".98rem", md: "1rem" },
                mb: 3,
              }}
              component="ul"
            >
              <li>• لأصحاب المتاجر: يتكامل مع سلة، زد، Shopify، وWooCommerce. يقرأ منتجاتك وسياساتك  ويتعرف على الطلبات ويتتبعها ,ويرد بدقة وكأنه موظف مبيعات خبير.</li>
              <li>• لمن ما عنده متجر: متجر مخصص ينشأ خلال دقائق — هوية بصرية جاهزة، سلة ، ورابط مباشر لعملاءك تكوين الطلبات والتتبع .</li>
              <li>• متعدد القنوات: واتساب، تيليجرام، أو دردشة موقعك — في أي مكان يتواجد فيه عملاءك.</li>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 2,
                mb: 2,
                fontSize: { xs: ".95rem", md: "1rem" },
                fontStyle: "italic",
                opacity: 0.8,
              }}
            >
               النتيجة: خدمة أسرع، تجربة أفضل، ومبيعات أعلى بدون مجهود إضافي.
            </Typography>

            <StarBorder
              as="button"
              className="hero-button hero-star-button"
              color="magenta"
              speed="3s"
              thickness={1}
              onClick={scrollToWaitlist}
              style={{
                fontFamily: "Cairo, sans-serif",

                fontWeight: "bold",
                fontSize: isMdUp ? "1.1rem" : "1rem",
                cursor: "pointer",
                border: "none",
                color: "white",
                textAlign: "center",
                display: "inline-block",
              }}
            >
              انضم لقائمة المهتمين
            </StarBorder>

                    </Box>

          {/* الشعار/العنصر المرئي */}
          <Box
            sx={{
              display: { xs: "none", sm: "none", md: "none", lg: "flex" },
              justifyContent: "center",
              alignItems: "center",
              position: "relative",
              minHeight: { lg: 520 },
            }}
          >
            <KaleemLogoGsap size={isXs ? 140 : isMdUp ? 500 : 180} speed={1} />
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
