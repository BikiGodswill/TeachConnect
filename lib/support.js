// Support contact shown on the floating button and the footer.
export const WHATSAPP_NUMBER = "237683467610"; // +237 237683467610
export const WHATSAPP_DISPLAY = "+237 6 83 46 76 10";
export const whatsappLink = (text = "Hello Hutors, I need help.") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

// WhatsApp group invite link (set NEXT_PUBLIC_WHATSAPP_GROUP_URL in Vercel). Only real invite links are accepted.
const GROUP = (process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL || "").trim();
export const WHATSAPP_GROUP_URL =
  /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/.test(GROUP) ? GROUP : "";
