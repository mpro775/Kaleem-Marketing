// src/components/landing/FAQSection.tsx
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Container,
  Stack,
  useTheme,
  alpha,
  Chip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import { useRef, useState, type RefObject } from "react";
import { useFaqAnimation } from "../hooks/useFaqAnimation";
import { faqs } from "../data/faqData";

export default function FAQSection() {
  const theme = useTheme();
  const [expanded, setExpanded] = useState<string | false>(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // 2. استدعاء الخطاف وتمرير المرجع له
  useFaqAnimation(sectionRef as RefObject<HTMLElement>);
  const handleChange = (panel: string) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <Box
      ref={sectionRef}
      id="faq"
      sx={{
        py: { xs: 8, md: 12 },
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${theme.palette.primary.main}, ${theme.palette.secondary.main}, ${theme.palette.primary.main}, transparent)`,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
        }
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={6}>
          {/* Header */}
          <Box textAlign="center" className="faq-header">
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: 3,
                position: 'relative'
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 2,
                  borderRadius: '50%',
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                }}
              >
                <HelpOutlineIcon
                  sx={{
                    fontSize: '3rem',
                    color: theme.palette.primary.dark,
                  }}
                />
              </Box>
            </Box>

            <Typography
              className="faq-title"
              variant="h2"
              component="h2"
              sx={{
                fontWeight: 800,
                background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.dark})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
                fontSize: { xs: '2.2rem', md: '3rem' },
                textShadow: `0 2px 4px ${alpha(theme.palette.primary.main, 0.2)}`,
                letterSpacing: '-0.02em'
              }}
            >
              الأسئلة الشائعة
            </Typography>

            <Typography
              variant="h5"
              className="faq-subtitle"
              color="text.secondary"
              sx={{
                maxWidth: '700px',
                mx: 'auto',
                fontSize: { xs: '1.1rem', md: '1.3rem' },
                lineHeight: 1.7,
                fontWeight: 400,
                opacity: 0.9
              }}
            >
              إجابات مفصلة على أكثر الأسئلة شيوعًا حول منصة كّليم وخدماتنا المتميزة
            </Typography>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Chip
                label={`${faqs.length} سؤال شائع`}
                color="primary"
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  '& .MuiChip-label': {
                    fontSize: '0.9rem'
                  }
                }}
              />
              <Chip
                label="محدث بانتظام"
                color="primary"
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  '& .MuiChip-label': {
                    fontSize: '0.9rem'
                  }
                }}
              />
            </Box>
          </Box>

          {/* FAQ List */}
          <Box className="faq-list">
            {faqs.map((faq, index) => (
              <Box key={index} sx={{ mb: 3 }}>
                <Accordion
                  className="faq-accordion-item"
                  expanded={expanded === `panel${index}`}
                  onChange={handleChange(`panel${index}`)}
                  sx={{
                    background: `linear-gradient(135deg, ${alpha('#fff', 0.9)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                    borderRadius: '20px !important',
                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.1)}, 0 2px 8px ${alpha(theme.palette.common.black, 0.05)}`,
                    border: `2px solid ${alpha(theme.palette.primary.main, 0.08)}`,
                    '&:before': { display: 'none' },
                    '&.Mui-expanded': {
                      margin: '0 !important',
                      boxShadow: `0 8px 30px ${alpha(theme.palette.primary.main, 0.2)}, 0 4px 12px ${alpha(theme.palette.common.black, 0.1)}`,
                      borderColor: alpha(theme.palette.primary.main, 0.25),
                      background: `linear-gradient(135deg, ${alpha('#fff', 0.95)}, ${alpha(theme.palette.background.paper, 0.98)})`,
                      transform: 'translateY(-2px)',
                    },
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      boxShadow: `0 6px 25px ${alpha(theme.palette.primary.main, 0.15)}, 0 3px 10px ${alpha(theme.palette.common.black, 0.08)}`,
                      borderColor: alpha(theme.palette.primary.main, 0.15),
                      transform: 'translateY(-1px)',
                    },
                    overflow: 'hidden',
                    position: 'relative',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.main})`,
                      opacity: 0,
                      transition: 'opacity 0.3s ease',
                    },
                    '&.Mui-expanded::before': {
                      opacity: 1,
                    }
                  }}
                >
                  <AccordionSummary
                    expandIcon={
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.main})`,
                          color: 'white',
                          transform: expanded === `panel${index}` ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'all 0.3s ease',
                    
                          boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.3)}`,
                        }}
                      >
                        <ExpandMoreIcon sx={{ fontSize: '1.2rem' }} />
                      </Box>
                    }
                    sx={{
                    
                      minHeight: '80px !important',
                      '&.Mui-expanded': {
                        minHeight: '80px !important',
                      },
                      '& .MuiAccordionSummary-content': {
                        my: '18px !important',
                        mr: 2,
                        '&.Mui-expanded': {
                          my: '18px !important',
                        }
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <QuestionAnswerIcon
                        sx={{
                          color: theme.palette.primary.dark,
                          fontSize: '1.5rem',
                          mt: 0.5,
                          opacity: 0.8
                        }}
                      />
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: '1.1rem', md: '1.2rem' },
                          color: 'primary.dark',
                          textAlign: 'right'
                        }}
                      >
                        {faq.q}
                      </Typography>
                    </Box>
                  </AccordionSummary>

                  <AccordionDetails
                    sx={{
                      px: { xs: 2.5, md: 4 },
                      pb: { xs: 3, md: 4 },
                      pt: 0.5,
                      background: alpha(theme.palette.background.default, 0.5),
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{
                        fontSize: { xs: '1rem', md: '1.05rem' },
                        lineHeight: 1.8,
                        fontWeight: 400,
                        pl: 2,
                        pt: 0.5,
                      }}
                    >
                      {faq.a}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Box>
            ))}
          </Box>

       
        </Stack>
      </Container>
    </Box>
  );
}