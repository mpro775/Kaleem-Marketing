// src/components/landing/comparisonData.ts
import React from "react";

// Icons
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AppsIcon from "@mui/icons-material/Apps";
import DashboardIcon from "@mui/icons-material/Dashboard";
import StorefrontIcon from "@mui/icons-material/Storefront";
import GroupsIcon from "@mui/icons-material/Groups";
import GppBadIcon from "@mui/icons-material/GppBad";
import RecommendIcon from "@mui/icons-material/Recommend";
import HubIcon from "@mui/icons-material/Hub";
import TuneIcon from "@mui/icons-material/Tune";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import StoreIcon from "@mui/icons-material/Store";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import SecurityIcon from "@mui/icons-material/Security";
import FindReplaceIcon from "@mui/icons-material/FindReplace";

export interface ComparisonItemData {
  icon: React.ReactNode;
  text: string;
}

export interface ComparisonPair {
  before: ComparisonItemData;
  after: ComparisonItemData;
}

/** أزواج متقابلة: كل مشكلة ⇔ حل مباشر */
export const pairs: ComparisonPair[] = [
  {
    before: { icon: <AccessTimeIcon />, text: "تأخر الردود (من دقائق إلى ساعات)" },
    after:  { icon: <AccessTimeIcon />, text: "ردود فورية تفهم السياق واللهجات" },
  },
  {
    before: { icon: <ChatBubbleOutlineIcon />, text: "متابعة الطلبات والشحن يدويًا ومُجهِدًا" },
    after:  { icon: <LocalShippingIcon />, text: "تتبّع تلقائي للحالة ورقم الشحنة داخل المحادثة" },
  },
  {
    before: { icon: <AppsIcon />, text: "تكرر الأسئلة نفسها عبر قنوات مختلفة" },
    after:  { icon: <QuestionAnswerIcon />, text: "قاعدة معرفة حيّة بإجابات موحّدة تقلّل التكرار" },
  },
  {
    before: { icon: <DashboardIcon />, text: "صعوبة استخراج تقارير واضحة لاتخاذ قرار" },
    after:  { icon: <QueryStatsIcon />, text: "تحليلات لحظية ولوحات متابعة قابلة للتنفيذ" },
  },
  {
    before: { icon: <StorefrontIcon />, text: "إدخال بيانات المتجر/السياسات يدويًا وبشكل مشتّت" },
    after:  { icon: <StoreIcon />, text: "تكامل مباشر يقرأ الكتالوج والسياسات ويحدّثها" },
  },
  {
    before: { icon: <GroupsIcon />, text: "اعتماد كبير على موظفين إضافيين لتغطية الردود" },
    after:  { icon: <SupportAgentIcon />, text: "تشغيل 24/7 بدون توظيف إضافي أو مناوبات" },
  },
  {
    before: { icon: <GppBadIcon />, text: "مخاطر خصوصية بسبب أدوات متفرقة وغير موحّدة" },
    after:  { icon: <SecurityIcon />, text: "ضوابط وصول وسجلات تدقيق وتشفير يحمي البيانات" },
  },
  {
    before: { icon: <RecommendIcon />, text: "ضياع مبيعات عند نفاد منتج لعدم وجود بدائل" },
    after:  { icon: <FindReplaceIcon />, text: "اقتراح بدائل قريبة وفتح طلبات مسبقة للحفاظ على التحويل" },
  },
  {
    before: { icon: <HubIcon />, text: "قنوات متفرقة وصندوق وارد مشتّت بين عدة أدوات" },
    after:  { icon: <HubIcon />, text: "صندوق وارد موحّد لواتساب/تيليجرام/الويب في مكان واحد" },
  },
  {
    before: { icon: <TuneIcon />, text: "عدم اتساق نبرة الردود وجودتها بين الموظفين" },
    after:  { icon: <TuneIcon />, text: "قواعد رد ونبرة موحّدة قابلة للضبط لكل قناة" },
  },
];

/** اشتقاق القوائم النهائية مع تطابق مؤكد في الطول والترتيب */
export const beforeItems: ComparisonItemData[] = pairs.map(p => p.before);
export const afterItems:  ComparisonItemData[] = pairs.map(p => p.after);
