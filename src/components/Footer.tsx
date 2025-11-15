import React from 'react';
import { Facebook, Twitter, Instagram, MessageCircle } from 'lucide-react';
import { SocialMediaSettings, ContactSettings } from '../lib/settings-loader';

interface FooterProps {
  socialMedia?: SocialMediaSettings;
  contactInfo?: ContactSettings;
}

const Footer: React.FC<FooterProps> = ({ socialMedia, contactInfo }) => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <img
              src="/logo png.png"
              alt="RMoney Logo"
              className="h-24 w-auto mb-4"
            />
            <p className="text-gray-300 mb-6 max-w-md">
              Conectando familias a través del océano. Enviamos tus remesas a Cuba de forma rápida,
              segura y confiable con las mejores tasas del mercado.
            </p>
            <div className="flex space-x-4">
              {socialMedia?.facebook && (
                <a
                  href={socialMedia.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-6 h-6" />
                </a>
              )}
              {socialMedia?.x && (
                <a
                  href={socialMedia.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                  aria-label="X (Twitter)"
                >
                  <Twitter className="w-6 h-6" />
                </a>
              )}
              {socialMedia?.instagram && (
                <a
                  href={socialMedia.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-6 h-6" />
                </a>
              )}
              {socialMedia?.whatsapp && (
                <a
                  href={socialMedia.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                  aria-label="WhatsApp"
                >
                  <MessageCircle className="w-6 h-6" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => document.getElementById('inicio')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('quienes-somos')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                >
                  ¿Quiénes Somos?
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('ofertas')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                >
                  Ofertas
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('testimonios')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                >
                  Testimonios
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-gray-300 hover:text-[#00B871] transition-colors"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contacto</h3>
            <div className="space-y-3 text-sm">
              {contactInfo?.telefono && (
                <p className="text-gray-300">{contactInfo.telefono}</p>
              )}
              {contactInfo?.email && (
                <p className="text-gray-300">{contactInfo.email}</p>
              )}
              {contactInfo?.direccion && (
                <p className="text-gray-300">{contactInfo.direccion}</p>
              )}
            </div>

            {contactInfo?.horario && (
              <div className="mt-6">
                <h4 className="font-semibold mb-2">Horarios de Oficina</h4>
                <p className="text-sm text-gray-300 whitespace-pre-line">
                  {contactInfo.horario}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-300 text-sm">
              © 2025 RMoney. Todos los derechos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-300 hover:text-[#00B871] text-sm transition-colors">
                Términos y Condiciones
              </a>
              <a href="#" className="text-gray-300 hover:text-[#00B871] text-sm transition-colors">
                Política de Privacidad
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
