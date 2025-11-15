import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { loadSocialMediaSettings } from '../lib/settings-loader';

interface WhatsAppButtonProps {
  preloadedUrl?: string | null;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ preloadedUrl }) => {
  const [whatsappUrl, setWhatsappUrl] = useState<string>(preloadedUrl || '');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (preloadedUrl) {
      setWhatsappUrl(preloadedUrl);
    }
  }, [preloadedUrl]);

  useEffect(() => {
    const loadWhatsApp = async () => {
      if (!preloadedUrl) {
        const settings = await loadSocialMediaSettings();
        if (settings?.whatsapp) {
          setWhatsappUrl(settings.whatsapp);
        }
      }
    };

    loadWhatsApp();

    const handleCookieUpdate = async () => {
      const settings = await loadSocialMediaSettings();
      if (settings?.whatsapp) {
        setWhatsappUrl(settings.whatsapp);
      }
    };

    const handleScroll = () => {
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('cookiesUpdated', handleCookieUpdate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('cookiesUpdated', handleCookieUpdate);
    };
  }, [preloadedUrl]);

  if (!whatsappUrl) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed right-6 bottom-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:bg-[#20BA5A] transition-all duration-300 transform hover:scale-110 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      aria-label="Contactar por WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
    </a>
  );
};

export default WhatsAppButton;
