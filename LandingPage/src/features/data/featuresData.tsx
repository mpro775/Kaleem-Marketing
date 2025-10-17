// src/components/landing/featuresData.tsx
import React from 'react';

// استيراد الأيقونات المستخدمة
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HubIcon from "@mui/icons-material/Hub";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import SecurityIcon from "@mui/icons-material/Security";
import StoreIcon from "@mui/icons-material/Store";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LanguageIcon from "@mui/icons-material/Language";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import PsychologyIcon from "@mui/icons-material/Psychology";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import FindReplaceIcon from "@mui/icons-material/FindReplace";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";

// تعريف نوع البيانات لكل ميزة لمزيد من الأمان البرمجي
export interface Feature {
  icon: React.ReactNode;
  title: string;
  desc: string;
  gradient: string;
}

// تصدير مصفوفة الميزات ليتم استيرادها في أي مكان آخر
export const features: Feature[] = [
  // 🧠 الذكاء والتخصيص
  {
    icon: <AutoAwesomeIcon />,
    title: "ذكاء منطقي",
    desc: "يتحدث بلهجتك المحلية ويفهم سياق أسئلة عملائك كأنه موظف حقيقي.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <PsychologyIcon />,
    title: "يفهم نية العميل",
    desc: "يحلل الرسائل (شراء، استفسار، شكوى...) ويحولها إلى إجراء مباشر.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <LightbulbIcon />,
    title: "تعلم مستمر",
    desc: "يتطور من كل محادثة ويقترح عليك ما يحتاجه ليصبح أدق وأفضل.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },

  // 💰 المبيعات والمنتجات
  {
    icon: <FindReplaceIcon />,
    title: "بدائل ذكية",
    desc: "إذا المنتج غير متوفر، يقترح أقرب البدائل في السعر والمواصفات.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <Inventory2Icon />,
    title: "متابعة المخزون",
    desc: "يسجل المنتجات الناقصة وينبهك أو يفتح طلبات مسبقة.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <LocalShippingIcon />,
    title: "تتبع الطلبات",
    desc: "يعرض للعميل حالة الطلب ورقم التتبع مباشرة داخل المحادثة.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },

  // 💬 التجربة والقنوات
  {
    icon: <ThumbUpAltIcon />,
    title: "ردود فورية",
    desc: "كل عميل يحصل على إجابة دقيقة ومخصصة فورًا، بدون انتظار.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <HubIcon />,
    title: "كل القنوات في مكان واحد",
    desc: "إدارة واتساب، تيليجرام، ودردشة موقعك من لوحة واحدة.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <AccessTimeIcon />,
    title: "متاح 24/7",
    desc: "يعمل ليل نهار للرد على العملاء وزيادة مبيعاتك بلا توقف.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },

  // ⚙️ الإدارة والتشغيل
  {
    icon: <StoreIcon />,
    title: "تكامل المتاجر",
    desc: "يتصل بسهولة مع سلة، زد، Shopify وWooCommerce.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <StorefrontIcon />,
    title: "متجر مصغّر فوري",
    desc: "لو ما عندك متجر، تطلق واحد أنيق وبسيط خلال دقائق.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <ToggleOffIcon />,
    title: "تحكم كامل",
    desc: "إيقاف وتشغيل كّليم في أي قناة أو محادثة بضغطة واحدة.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },

  // 🔒 الأمان والتحليلات
  {
    icon: <SecurityIcon />,
    title: "أمان وخصوصية",
    desc: "بياناتك وبيانات عملاءك محمية بأعلى معايير الأمان.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <QueryStatsIcon />,
    title: "تحليلات لحظية",
    desc: "تقارير فورية توضح اهتمامات عملائك وتساعدك على النمو.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <ReportProblemIcon />,
    title: "تنبيهات النواقص",
    desc: "يسرد لك الأسئلة التي لم يُجب عليها لتضيفها وتحسّن الأداء.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
  {
    icon: <LanguageIcon />,
    title: "واجهة عربية بالكامل",
    desc: "لوحة تحكم سهلة ومفهومة تدعم العربية 100٪.",
    gradient: "linear-gradient(90deg, #7E66AC, #502e91)",
  },
];

