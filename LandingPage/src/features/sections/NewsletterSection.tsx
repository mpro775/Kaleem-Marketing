// Newsletter subscription component
import { useState } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  alpha,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EmailIcon from "@mui/icons-material/Email";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import axios from "../../shared/api/axios";
import { trackNewsletterSignup, trackFormSubmission, trackError } from "../../shared/utils/analytics";

const Section = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingTop: theme.spacing(8),
  paddingBottom: theme.spacing(10),
  background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}10)`,
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const NewsletterForm = styled(Box)(({ theme }) => ({
  backgroundColor: "background.paper",
  borderRadius: 3,
  padding: theme.spacing(4),
  boxShadow: theme.shadows[4],
  maxWidth: 600,
  margin: "0 auto",
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
}));

export default function NewsletterSection() {
  const [form, setForm] = useState({
    email: "",
    name: "",
    frequency: "monthly",
    topics: "product_updates",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: string) => (event: any) => {
    setForm(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!form.email || !form.email.includes("@")) {
      setError("يرجى إدخال بريد إلكتروني صالح");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post("/newsletter/subscribe", {
        email: form.email,
        name: form.name || undefined,
        frequency: form.frequency,
        topics: form.topics,
      });

      setSuccess(true);

      // Track newsletter signup
      trackNewsletterSignup({
        email: form.email,
        frequency: form.frequency,
        topics: form.topics,
      });

      trackFormSubmission("newsletter_signup", {
        frequency: form.frequency,
        topics: form.topics,
      });

      // Reset form
      setForm({
        email: "",
        name: "",
        frequency: "monthly",
        topics: "product_updates",
      });

    } catch (e: any) {
      const errorMessage = e?.response?.data?.message || "حدث خطأ أثناء الاشتراك";
      setError(errorMessage);

      // Track error
      trackError(errorMessage, "newsletter_signup_error", "form_submission");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section id="newsletter" dir="rtl">
      <Container maxWidth="md">
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Chip
            label="ابقَ على اطلاع"
            sx={{
              mb: 3,
              fontSize: "0.9rem",
              fontWeight: 600,
              backgroundColor: "primary.main",
              color: "white",
            }}
          />

          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              mb: 2,
              fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            اشترك في نشرتنا الإخبارية
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              fontSize: "1.1rem",
              lineHeight: 1.6,
              maxWidth: 500,
              mx: "auto",
            }}
          >
            احصل على أحدث المستجدات والنصائح والعروض الحصرية من كليم مباشرة في بريدك الإلكتروني
          </Typography>
        </Box>

        <NewsletterForm component="form" onSubmit={handleSubmit}>
          {success && (
            <Alert
              icon={<CheckCircleIcon fontSize="inherit" />}
              severity="success"
              sx={{ mb: 3, borderRadius: 2 }}
            >
              تم الاشتراك بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الاشتراك.
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="الاسم (اختياري)"
                value={form.name}
                onChange={handleChange("name")}
                fullWidth
                sx={{ flex: 1 }}
              />
              <TextField
                label="البريد الإلكتروني *"
                type="email"
                value={form.email}
                onChange={handleChange("email")}
                required
                fullWidth
                sx={{ flex: 1 }}
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <FormControl fullWidth sx={{ flex: 1 }}>
                <InputLabel>تردد الإرسال</InputLabel>
                <Select
                  value={form.frequency}
                  onChange={handleChange("frequency")}
                  label="تردد الإرسال"
                >
                  <MenuItem value="weekly">أسبوعي</MenuItem>
                  <MenuItem value="monthly">شهري</MenuItem>
                  <MenuItem value="quarterly">ربع سنوي</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ flex: 1 }}>
                <InputLabel>المواضيع المفضلة</InputLabel>
                <Select
                  value={form.topics}
                  onChange={handleChange("topics")}
                  label="المواضيع المفضلة"
                >
                  <MenuItem value="product_updates">تحديثات المنتج</MenuItem>
                  <MenuItem value="tips_and_tricks">نصائح وخبرات</MenuItem>
                  <MenuItem value="industry_news">أخبار الصناعة</MenuItem>
                  <MenuItem value="promotions">العروض والتخفيضات</MenuItem>
                  <MenuItem value="all">جميع المواضيع</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? null : <EmailIcon />}
              sx={{
                py: 1.5,
                fontSize: "1.1rem",
                fontWeight: 600,
                borderRadius: 2,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                "&:hover": {
                  background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
                },
              }}
            >
              {loading ? "جاري الاشتراك..." : "اشترك الآن"}
            </Button>

            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
              لن نشارك بريدك الإلكتروني مع أي طرف ثالث. يمكنك إلغاء الاشتراك في أي وقت.
            </Typography>
          </Stack>
        </NewsletterForm>
      </Container>
    </Section>
  );
}
