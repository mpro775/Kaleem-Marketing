// src/components/landing/Navbar.tsx
import React from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
  Link as MLink,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import GooeyNav from "./GooeyNav";

type NavLink = { label: string; href: string };

const NAV_LINKS: NavLink[] = [
  { label: "الرئيسية", href: "#hero" },
  { label: "المميزات ", href: "#features" },
  { label: "كيف يعمل", href: "#how-it-works" },
  { label: "التكاملات", href: "#integrations" },
  { label: "الأسئلة الشائعة", href: "#faq" },
];

function scrollToHash(hash: string) {
  const id = hash.replace(/^#/, "");
  const el = document.getElementById(id);
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (el) {
    el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up("md"));

  const [open, setOpen] = React.useState(false);
  const toggle = (v: boolean) => () => setOpen(v);

  const activeHash =
    typeof window !== "undefined" && location.hash ? location.hash : "#hero";

  const items = NAV_LINKS.map(l => ({ label: l.label, href: l.href }));

  const go = (href: string) => () => {
    if (href.startsWith("#")) {
      if (location.pathname !== "/") {
        navigate("/" + href);
        setTimeout(() => scrollToHash(href), 0);
      } else {
        scrollToHash(href);
      }
      setOpen(false);
      return;
    }
  };

  const scrollToWaitlist = () =>
    document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <AppBar
        position="fixed"
        dir="rtl"
        sx={{
          top: 0,
          left: 0,
          right: 0,
          zIndex: (t) => t.zIndex.appBar,
          bgcolor: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(8px)",
          borderBottom: (t) => `1px solid ${t.palette.divider}`,
          boxShadow: "none",
          px: { xs: 2, md: 6 },
        }}
      >
        {/* Skip link */}
        <MLink
          href="#main-content"
          sx={{
            position: "absolute",
            right: -9999,
            "&:focus": {
              right: 16,
              top: 8,
              zIndex: 2000,
              p: 1,
              bgcolor: "background.paper",
              border: (t) => `1px solid ${t.palette.divider}`,
              borderRadius: 1,
            },
          }}
        >
          تخطِّ إلى المحتوى
        </MLink>

        <Toolbar
          sx={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            p: "0 !important",
            minHeight: { xs: 64, md: 72 },
          }}
        >
          {/* Hamburger */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              onClick={toggle(true)}
              aria-label="فتح القائمة"
              sx={{
                position: "absolute",
                left: 8,
                top: "50%",
                transform: "translateY(-50%)",
              }}
            >
              <MenuIcon />
            </IconButton>
          </Box>

          {/* Logo */}
          <Box
            onClick={go("#hero")}
            aria-label="العودة للرئيسية"
            sx={{
              position: { xs: "absolute", md: "static" },
              left: { xs: "50%", md: "auto" },
              transform: { xs: "translateX(-50%)", md: "none" },
              display: "flex",
              alignItems: "center",
              gap: 1,
              cursor: "pointer",
            }}
          >
            <img
              src={logo}
              alt="Kleem"
              style={{
                height: isMdUp ? 44 : 40,
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </Box>

          {/* Desktop nav (gooey official) */}
<Box
  className="gooey-nav--light"                    // نستخدمه لتخصيص الألوان على خلفية فاتحة
  sx={{ display: { xs: 'none', md: 'block' }, zIndex: 4 }}
  style={
    {
      // ألوان الجزيئات (اختياري)
      ['--color-1']: '#8a6be8',
      ['--color-2']: '#6f57cf',
      ['--color-3']: '#563fa6',
      ['--color-4']: '#9c88ff',
      // خلفية الفلتر (لازم تكون فاتحة عندك)
      ['--goo-bg']: '#fff',
    } as React.CSSProperties
  }
>
  <GooeyNav
    items={items}
    particleCount={15}
    particleDistances={[90, 10]}
    particleR={100}
    initialActiveIndex={Math.max(0, items.findIndex(i => i.href === activeHash))}
    animationTime={600}
    timeVariance={300}
    colors={[1, 2, 3, 1, 2, 3, 1, 4]}
    onSelect={(href) => {
      if (href.startsWith('#')) {
        if (location.pathname !== '/') {
          navigate('/' + href);
          setTimeout(() => scrollToHash(href), 0);
        } else {
          scrollToHash(href);
        }
        setOpen(false);
      }
    }}
  />
</Box>


          {/* Desktop CTAs → always anchors */}
          <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 1.2, zIndex: 5 }}>
            <Button
              variant="contained"
              onClick={scrollToWaitlist}
              sx={{
                background: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                px: 3,
                fontWeight: 800,
                borderRadius: 2,
                boxShadow: "none",
              }}
            >
              انضم لقائمة المهتمين
            </Button>
            <Button
              variant="outlined"
              onClick={go("#storefront")}
              sx={{
                color: "#563fa6",
                border: "1px solid #563fa6",
                px: 2.5,
                fontWeight: 800,
                borderRadius: 2,
                backgroundImage: "none",
                "&:hover": { backgroundColor: "rgba(86,63,166,.06)" },
              }}
            >
              المتجر 
            </Button>
          </Box>
        </Toolbar>

        {/* Mobile drawer */}
        <Drawer anchor="left" open={open} onClose={toggle(false)} ModalProps={{ keepMounted: true }}>
          <Box sx={{ width: 320, p: 2 }} role="presentation">
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <img src={logo} alt="Kaleem" style={{ height: 35, width: "auto", objectFit: "contain" }} />
              </Box>
              <IconButton aria-label="إغلاق" onClick={toggle(false)}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Divider />

            <List component="nav" aria-label="قائمة الروابط" sx={{ textAlign: "center" }}>
              {NAV_LINKS.map((l) => (
                <ListItemButton key={l.label} onClick={go(l.href)}>
                  <ListItemText primaryTypographyProps={{ align: "center" }} primary={l.label} />
                </ListItemButton>
              ))}
            </List>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mt: 1, alignItems: "center" }}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => {
                  scrollToWaitlist();
                  setOpen(false);
                }}
                sx={{
                  background: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                  fontWeight: 800,
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                انضم لقائمة المهتمين
              </Button>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  go("#storefront")();
                  setOpen(false);
                }}
                sx={{
                  color: "#563fa6",
                  border: "1px solid #563fa6",
                  borderRadius: 2,
                  backgroundImage: "none",
                  "&:hover": { backgroundColor: "rgba(86,63,166,.06)" },
                }}
              >
                المتجر 
              </Button>
            </Box>
          </Box>
        </Drawer>
      </AppBar>

      <Box sx={{ height: { xs: 64, md: 72 } }} />
    </>
  );
}
