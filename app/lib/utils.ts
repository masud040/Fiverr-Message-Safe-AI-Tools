export const restrictedWords = [
  "WhatsApp",
  "Telegram",
  "Skype",
  "Zoom",
  "Email",
  "Gmail",
  "Yahoo",
  "Hotmail",
  "Phone",
  "Mobile",
  "Discord",
  "PayPal",
  "Venmo",
  "Bank transfer",
  "CashApp",
  "Direct payment",
  "Payment outside Fiverr",
  "Bitcoin",
  "Crypto",
  "Ethereum",
  "http://",
  "https://",
  "Google Drive",
  "Dropbox",
  "OneDrive",
  "WeTransfer",
  "Mega",
  "Project outside Fiverr",
  "Work outside Fiverr",
  "Hire me outside Fiverr",
  "Contact me privately",
  "Send files outside Fiverr",
  "Free trial",
  "Free service",
  "Discount code",
  "Coupon",
  "Buy now",
  "Click here",
  "Promo",
  "Promotion",
  "Advertisement",
  "Marketing outside Fiverr",
  "Skype call",
  "Zoom call",
  "WhatsApp call",
  "Personal details",
  "Social media handles",
  "External portfolio link"
];

export function checkRestrictedWords(text: string): string[] {
  const lowerText = text.toLowerCase();
  const foundWords: string[] = [];
  
  restrictedWords.forEach(word => {
    if (lowerText.includes(word.toLowerCase())) {
      foundWords.push(word);
    }
  });
  
  return [...new Set(foundWords)]; // Remove duplicates
}

export function highlightRestrictedWords(text: string): string {
  let highlightedText = text;
  
  restrictedWords.forEach(word => {
    const regex = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    highlightedText = highlightedText.replace(
      regex,
      '<span class="bg-red-200 text-red-700 px-1 rounded font-semibold">$1</span>'
    );
  });
  
  return highlightedText;
}