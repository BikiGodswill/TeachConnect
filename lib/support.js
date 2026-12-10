// Support contact shown on the floating button and the footer.
export const WHATSAPP_NUMBER = '237675229819'; // +237 6 75 22 98 19
export const WHATSAPP_DISPLAY = '+237 6 75 22 98 19';
export const whatsappLink = (text = 'Hello Teacher Connect, I need help.') => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
