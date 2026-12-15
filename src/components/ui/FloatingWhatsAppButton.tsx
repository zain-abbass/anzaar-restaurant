import { MessageCircle } from 'lucide-react';
import { useSiteContent } from '@/src/context/SiteContentContext';

export interface FloatingWhatsAppButtonProps {
  readonly message?: string;
}

export function FloatingWhatsAppButton({
  message = 'Assalam-o-Alaikum Anzaar Restaurant, I would like to inquire about dining or placing an order.',
}: FloatingWhatsAppButtonProps) {
  const { buildDynamicWhatsAppUrl, settings } = useSiteContent();

  return (
    <a
      href={buildDynamicWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${settings.restaurantName} on WhatsApp`}
      className="fixed bottom-4 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#D4AF37]/60 bg-[#181818]/95 px-3.5 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] sm:bottom-7 sm:right-7 sm:min-h-[48px] sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm"
    >
      <MessageCircle
        className="h-4 w-4 shrink-0 text-[#D4AF37] group-hover:text-[#080808]"
        aria-hidden="true"
      />
      <span className="whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
