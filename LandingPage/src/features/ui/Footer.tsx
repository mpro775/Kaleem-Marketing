// src/components/landing/Footer.tsx
import {
  Box,
  Container,
  Typography,

} from "@mui/material";
import { styled } from "@mui/material/styles";

const FooterRoot = styled(Box)(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
  borderTop: `2px solid ${theme.palette.primary.main}`,
}));

export default function Footer({ brand = "كليم" }: { brand?: string }) {



  return (
    <FooterRoot dir="rtl">
      <Container maxWidth="md">
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            py: { xs: 6, md: 8 },
            minHeight: "200px",
          }}
        >
          {/* البراند والوصف */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 900,
                mb: 2,
                background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {brand}
            </Typography>
            <Typography
              color="text.secondary"
              sx={{
                lineHeight: 1.7,
                fontSize: "1.1rem",
                maxWidth: "500px",
                mx: "auto"
              }}
            >
              مساعد متاجر ذكي بالعربية لزيادة مبيعاتك عبر القنوات المختلفة
            </Typography>
          </Box>

         
        </Box>
      </Container>
    </FooterRoot>
  );
}
