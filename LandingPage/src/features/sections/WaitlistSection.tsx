// src/components/landing/WaitlistSection.tsx
import { useMemo, useState } from "react";
import {
  Box, Container, Typography, TextField, Button, Alert,
  Stack, Chip, MenuItem, FormControlLabel, Checkbox, alpha
} from "@mui/material";
import { styled } from "@mui/material/styles";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import axios from "../../shared/api/axios";
import { getSessionId } from "../../shared/utils/session";
import { trackWaitlistSignup, trackFormSubmission, trackError } from "../../shared/utils/analytics";

const Section = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingTop: theme.spacing(8),
  paddingBottom: theme.spacing(10),
  background:
    theme.palette.mode === "dark"
      ? "linear-gradient(180deg, rgba(255,255,255,0.02), transparent)"
      : "linear-gradient(180deg, #fff, #f8fafc)",
  overflow: "hidden",

  "&::before": {
    content: '""',
    position: "absolute",
    top: -50,
    left: -50,
    right: -50,
    bottom: -50,
    background:
      "conic-gradient(from 180deg at 50% 50%, rgba(86,63,166,0.03), rgba(255,133,0,0.03), rgba(86,63,166,0.03))",
    filter: "blur(80px)",
    opacity: 0.4,
    pointerEvents: "none",
    zIndex: 0,
  },
}));

type FormState = {
  name: string;
  email: string;
  phone: string;
  hasStore: "yes" | "no";
  platform: "Salla" | "Zid" | "Shopify" | "WooCommerce" | "None";
  interest: "assistant" | "mini-store" | "both";
  notes: string;
  agree: boolean;
  // honeypot
  company?: string;
};

function getUTM() {
  const url = new URL(window.location.href);
  const qp = url.searchParams;
  const keys = ["utm_source","utm_medium","utm_campaign","utm_term","utm_content"];
  const out: Record<string, string> = {};
  keys.forEach(k => { const v = qp.get(k); if (v) out[k] = v; });
  return {
    ...out,
    pageUrl: url.toString(),
    referrer: document.referrer || undefined,
  };
}

export default function WaitlistSection() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    hasStore: "no",
    platform: "None",
    interest: "both",
    notes: "",
    agree: true,
    company: "", // honeypot
  });
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const disabled = useMemo(() => {
    const emailOk = /\S+@\S+\.\S+/.test(form.email);
    return loading || !emailOk || !form.agree;
  }, [form, loading]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = "checked" in e.target ? e.target.checked : false;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(false);

    // honeypot: إن امتلأت الحقل المخفي نرفض الإرسال
    if (form.company && form.company.trim().length > 0) {
      setErr("تم رفض الإرسال.");
      return;
    }

    try {
      setLoading(true);
      const sessionId = getSessionId();

      await axios.post(
        `/waitlist-leads`,
        {
          sessionId,
          email: form.email,
          name: form.name || undefined,
          phone: form.phone || undefined,
          hasStore: form.hasStore,
          platform: form.platform,
          interest: form.interest,
          notes: form.notes || undefined,
          ...getUTM(),
        }
      );

      setOk(true);

      // Track successful waitlist signup
      trackWaitlistSignup({
        email: form.email,
        hasStore: form.hasStore,
        platform: form.platform,
        interest: form.interest,
      });

      trackFormSubmission('waitlist_signup', {
        hasStore: form.hasStore,
        platform: form.platform,
        interest: form.interest,
      });

      // حفظ سريع محلّيًا لتجربة أفضل
      localStorage.setItem("kleem:waitlistJoined", "1");
      setForm((f) => ({ ...f, notes: "" }));
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "تعذّر الإرسال، حاول لاحقًا.";
      setErr(errorMessage);

      // Track form submission error
      trackError(errorMessage, 'waitlist_form_error', 'form_submission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section id="waitlist" dir="rtl">
      <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
        <Box sx={{
          textAlign: "center",
          mb: 6,
          maxWidth: 600,
          mx: "auto"
        }}>
          <Chip
            label="وصول مبكّر"
            sx={{
              mb: 3,
              fontSize: "0.9rem",
              fontWeight: 600,
                backgroundColor: "primary.main",
              color: "white",
              "&:hover": {
                backgroundColor: "primary.dark"
              }
            }}
          />

          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              mb: 2,
              fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
              backgroundColor: "primary.dark",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              lineHeight: 1.2
            }}
          >
            انضم لقائمة المهتمين
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              fontSize: "1.1rem",
              lineHeight: 1.6,
              maxWidth: 500,
              mx: "auto"
            }}
          >
            سجّل بريدك وبعض التفاصيل لنرسل لك الدعوة للإصدار الأوّل والمزايا الحصرية للأوائل.
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{
            p: { xs: 2.5, sm: 3.5, md: 4 },
            borderRadius: 4,
            backgroundColor: "background.paper",
            border: (t) => `2px solid ${alpha(t.palette.primary.main, 0.08)}`,
            boxShadow: (t) =>
              t.palette.mode === "dark"
                ? "0 20px 40px rgba(0,0,0,0.3)"
                : "0 20px 40px rgba(2,6,23,0.08), 0 8px 20px rgba(2,6,23,0.04)",
            position: "relative",
            zIndex: 1,
            maxWidth: 600,
            mx: "auto",
            backdropFilter: "blur(10px)",
            "&:hover": {
              borderColor: (t) => alpha(t.palette.primary.main, 0.15),
              transform: "translateY(-2px)",
              transition: "all 0.3s ease-in-out",
            }
          }}
        >
          <Stack spacing={3}>
            {/* honeypot */}
            <TextField
              name="company"
              label="Company"
              value={form.company}
              onChange={onChange}
              sx={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
            />

            <TextField
              name="email"
              label="البريد الإلكتروني *"
              value={form.email}
              onChange={onChange}
              required
              type="email"
              inputMode="email"
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.primary.main, 0.05)
                      : alpha(theme.palette.primary.main, 0.02),
                  "&:hover": {
                    backgroundColor: (theme) =>
                      theme.palette.mode === "dark"
                        ? alpha(theme.palette.primary.main, 0.08)
                        : alpha(theme.palette.primary.main, 0.04),
                  },
                  "&.Mui-focused": {
                    backgroundColor: (theme) =>
                      theme.palette.mode === "dark"
                        ? alpha(theme.palette.primary.main, 0.1)
                        : alpha(theme.palette.primary.main, 0.05),
                  }
                }
              }}
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5}>
              <TextField
                name="name"
                label="الاسم (اختياري)"
                value={form.name}
                onChange={onChange}
                sx={{ flex: 1 }}
              />
              <TextField
                name="phone"
                label="الجوال (اختياري)"
                value={form.phone}
                onChange={onChange}
                inputMode="tel"
                sx={{ flex: 1 }}
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5}>
              <TextField
                select
                name="hasStore"
                label="هل لديك متجر؟"
                value={form.hasStore}
                onChange={onChange}
                sx={{ flex: 1 }}
              >
                <MenuItem value="yes">نعم</MenuItem>
                <MenuItem value="no">لا</MenuItem>
              </TextField>

              <TextField
                select
                name="platform"
                label="المنصة"
                value={form.platform}
                onChange={onChange}
                helperText="اختر منصتك إن وجدت"
                sx={{ flex: 1 }}
              >
                <MenuItem value="Salla">سلة</MenuItem>
                <MenuItem value="Zid">زد</MenuItem>
                <MenuItem value="Shopify">Shopify</MenuItem>
                <MenuItem value="WooCommerce">WooCommerce</MenuItem>
                <MenuItem value="None">لا يوجد</MenuItem>
              </TextField>
            </Stack>

            <TextField
              select
              name="interest"
              label="ما يهمّك أكثر"
              value={form.interest}
              onChange={onChange}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.secondary.main, 0.05)
                      : alpha(theme.palette.secondary.main, 0.02),
                }
              }}
            >
              <MenuItem value="assistant">مساعد المحادثة</MenuItem>
              <MenuItem value="mini-store">المتجر المصغّر</MenuItem>
              <MenuItem value="both">كلاهما</MenuItem>
            </TextField>

            <TextField
              name="notes"
              label="ملاحظات (اختياري)"
              value={form.notes}
              onChange={onChange}
              multiline
              minRows={3}
              placeholder="أخبرنا المزيد عن احتياجاتك..."
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.grey[800], 0.3)
                      : alpha(theme.palette.grey[50], 0.8),
                }
              }}
            />

            <Box sx={{
              backgroundColor: (theme) =>
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.primary.main, 0.05)
                  : alpha(theme.palette.primary.main, 0.03),
              borderRadius: 2,
              p: 2,
              border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            }}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="agree"
                    checked={form.agree}
                    onChange={onChange}
                    sx={{
                      color: "primary.main",
                      "&.Mui-checked": {
                        color: "primary.main",
                      },
                      "& .MuiSvgIcon-root": {
                        fontSize: 24,
                      }
                    }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{
                    fontSize: "0.9rem",
                    lineHeight: 1.4,
                    cursor: "pointer",
                    "& a": {
                      color: "primary.main",
                      textDecoration: "none",
                      fontWeight: 600,
                      "&:hover": {
                        textDecoration: "underline",
                      }
                    }
                  }}>
                    أوافق على استلام مراسلات متعلقة بالإطلاق و
                    <a href="/privacy" target="_blank"> سياسة الخصوصية</a>
                  </Typography>
                }
                sx={{ m: 0, width: "100%", alignItems: "flex-start" }}
              />
            </Box>

            {err && (
              <Alert
                severity="error"
                sx={{
                  borderRadius: 2,
                  "& .MuiAlert-icon": {
                    fontSize: "1.2rem"
                  }
                }}
              >
                {err}
              </Alert>
            )}

            {ok && (
              <Alert
                severity="success"
                sx={{
                  borderRadius: 2,
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.success.main, 0.1)
                      : alpha(theme.palette.success.main, 0.05),
                  border: (theme) => `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                  "& .MuiAlert-icon": {
                    fontSize: "1.2rem"
                  }
                }}
              >
                شكراً لانضمامك! سنراسلُك فور جاهزية الوصول المبكر.
              </Alert>
            )}

            <Button
              type="submit"
              size="large"
              variant="contained"
              disabled={disabled}
              startIcon={<RocketLaunchRoundedIcon />}
              sx={{
                fontWeight: 800,
                fontSize: "1.1rem",
                py: 1.8,
                px: 4,
                borderRadius: 3,
                backgroundColor: "primary.main",
                boxShadow: (theme) =>
                  theme.palette.mode === "dark"
                    ? "0 8px 20px rgba(86, 63, 166, 0.3)"
                    : "0 8px 20px rgba(86, 63, 166, 0.15)",
                "&:hover": {
                  backgroundColor: "primary.dark",
                  transform: "translateY(-2px)",
                  boxShadow: (theme) =>
                    theme.palette.mode === "dark"
                      ? "0 12px 25px rgba(86, 63, 166, 0.4)"
                      : "0 12px 25px rgba(86, 63, 166, 0.25)",
                },
                "&:disabled": {
                  background: "grey.100",
                  color: "grey.400",
                  boxShadow: "none"
                },
                transition: "all 0.3s ease-in-out",
              }}
            >
              انضم الآن
            </Button>
          </Stack>
        </Box>
      </Container>
    </Section>
  );
}
