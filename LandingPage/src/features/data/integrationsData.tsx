// src/components/landing/integrationsData.tsx
import React from "react";
import type { SvgIconProps } from "@mui/material/SvgIcon";

// متاجر / منصّات
import SallaIcon from "../../assets/Salla.svg";
import ZidIcon from "../../assets/Zid.svg";
import ShopifyIcon from "../../assets/Shopify.svg";
// (اختياري) أضف أيقونة WooCommerce إن وُجدت
// import WooIcon from "../../assets/WooCommerce.svg";

// قنوات محادثة
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import InstagramIcon from "@mui/icons-material/Instagram";
import FacebookIcon from "@mui/icons-material/Facebook";

export interface IntegrationItem {
  title: string;
  desc: string;
  iconImg?: string;                       // لشعارات SVG (سلة/زد/Shopify/...)
  Icon?: React.ElementType<SvgIconProps>; // لأيقونات MUI (واتساب/تليجرام/...)
  soon?: boolean;                         // شارة "قريبًا" إن لزم
  scale?: number;                         // تحكّم بالحجم عند الحاجة
}

// ملاحظات:
// - أبقينا الأوصاف قصيرة ومباشرة، تذكر القيمة الأساسية لكل تكامل.
// - يمكنك إظهار شارة "قريبًا" عبر الخاصية soon: true.

export const items: IntegrationItem[] = [
  // --- المتاجر / المنصّات ---
  {
    title: "Salla",
    desc: "مزامنة تلقائية للمنتجات، الأسعار، الطلبات والمخزون مع متجرك.",
    iconImg: SallaIcon,
    scale: 1.2,
  },
  {
    title: "Zid",
    desc: "ربط سلس يحدّث بيانات المنتجات والمخزون والطلبات لحظيًا.",
    iconImg: ZidIcon,
    scale: 1.2,
  },
  {
    title: "Shopify",
    desc: "تكامل احترافي يقرأ الكتالوج والسياسات ويغذّي الردود الذكية.",
    iconImg: ShopifyIcon,
  },
  // {
  //   title: "WooCommerce",
  //   desc: "تزامن المنتجات والسياسات لتجربة محادثة موجهة للمبيعات.",
  //   iconImg: WooIcon,
  //   soon: true,
  // },

  // --- قنوات المحادثة ---
  {
    title: "WhatsApp",
    desc: "فعّل كّليم عبر WhatsApp API أو QR ليرد على العملاء ويقود المبيعات.",
    Icon: WhatsAppIcon,
  },
  {
    title: "Telegram",
    desc: "بوت سريع وآمن يجيب فورًا داخل تيليجرام.",
    Icon: TelegramIcon,
  },
  {
    title: "Instagram DM",
    desc: "ردود ذكية في الخاص تزيد التحويل من الإنستغرام.",
    Icon: InstagramIcon,
  },
  {
    title: "Messenger",
    desc: "إدارة رسائل فيسبوك مع بقية القنوات في لوحة واحدة.",
    Icon: FacebookIcon,
  },
];
