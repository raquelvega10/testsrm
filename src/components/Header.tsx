import React, { useState, useEffect } from 'react';
import { Menu, X, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import Flag from 'react-world-flags';
import { getCookie } from '../lib/cookies';
import { getCountryByName } from '../lib/countries';
import { fetchPaymentMethodLogo } from '../lib/country-payment-api';
import CountryPaymentModal from './CountryPaymentModal';
import LoadingScreen from './LoadingScreen';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [countryCode, setCountryCode] = useState('');
  const [paymentLogo, setPaymentLogo] = useState('');
  const [currency, setCurrency] = useState('');
  const [isLoadingModal, setIsLoadingModal] = useState(false);
  const [isEditingPreferences, setIsEditingPreferences] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const loadHeaderData = async () => {
    const selectedCountry = getCookie('selected_country');
    const selectedPaymentMethod = getCookie('selected_payment_method');
    const selectedCurrency = getCookie('selected_currency');

    console.log('Loading header data:', {
      selectedCountry,
      selectedPaymentMethod,
      selectedCurrency,
      rawCookie: document.cookie
    });

    if (selectedCountry && selectedPaymentMethod && selectedCurrency) {
      setShowPreferences(true);

      if (selectedCountry === 'Otros Países') {
        setCountryCode('');
      } else {
        const country = getCountryByName(selectedCountry);
        console.log('Country result:', {
          countryName: selectedCountry,
          countryCode: country?.code
        });
        if (country) {
          setCountryCode(country.code);
        }
      }

      const logo = await fetchPaymentMethodLogo(selectedPaymentMethod);
      console.log('Payment logo:', logo);
      if (logo) {
        setPaymentLogo(logo);
      }

      setCurrency(selectedCurrency);
    } else {
      setShowPreferences(false);
      setCountryCode('');
      setPaymentLogo('');
      setCurrency('');
    }
  };

  useEffect(() => {
    loadHeaderData();

    const handleCookieUpdate = () => {
      loadHeaderData();
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('cookiesUpdated', handleCookieUpdate);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('cookiesUpdated', handleCookieUpdate);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleModalClose = async () => {
    setShowModal(false);
    setIsLoadingModal(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    loadHeaderData();
    setIsLoadingModal(false);
    setIsEditingPreferences(false);
  };

  const handlePreferencesClick = () => {
    setIsEditingPreferences(true);
    setShowModal(true);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  if (isEditingPreferences && showModal) {
    return (
      <>
        <LoadingScreen message="Cargando..." />
        <CountryPaymentModal onClose={handleModalClose} allowClose={false} />
      </>
    );
  }

  if (isLoadingModal) {
    return <LoadingScreen message="Actualizando preferencias..." />;
  }

  return (
    <>
      <header className={`fixed w-full top-0 z-50 transition-all duration-500 ${
        isScrolled || isMenuOpen ? 'bg-white shadow-sm' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-2">
          {/* Logo */}
          <div className="flex items-center -my-6">
            <img
              src="/logo png.png"
              alt="RMoney Logo"
              className={`h-28 w-auto transition-all duration-500 ${
                isScrolled || isMenuOpen ? '' : 'brightness-0 invert'
              }`}
            />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => scrollToSection('inicio')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              Inicio
            </button>
            <button
              onClick={() => scrollToSection('quienes-somos')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              ¿Quiénes Somos?
            </button>
            <button
              onClick={() => scrollToSection('ofertas')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              Ofertas
            </button>
            <button
              onClick={() => scrollToSection('testimonios')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              Testimonios
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              FAQ
            </button>
            <button
              onClick={() => scrollToSection('contacto')}
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              Contacto
            </button>
          </nav>

          {/* Desktop Right Section */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/iniciar_sesion"
              className={`font-medium transition-colors ${
                isScrolled ? 'text-gray-700 hover:text-[#00B871]' : 'text-white hover:text-gray-200'
              }`}
            >
              Iniciar Sesión
            </Link>
            <Link
              to="/registrar"
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isScrolled
                  ? 'border border-[#00B871] text-[#00B871] hover:bg-[#00B871] hover:text-white'
                  : 'border border-white text-white hover:bg-white hover:text-[#00B871]'
              }`}
            >
              Registrarse
            </Link>
            <button
              onClick={() => scrollToSection('ofertas')}
              className={`px-6 py-2 rounded-lg font-medium shadow-md transition-colors ${
                isScrolled
                  ? 'bg-[#00B871] text-white hover:bg-green-700'
                  : 'bg-white text-[#00B871] hover:bg-gray-100'
              }`}
            >
              Enviar remesa
            </button>
            {showPreferences && (
              <div
                onClick={handlePreferencesClick}
                className={`flex items-center justify-center gap-2 py-2 px-3 cursor-pointer group relative border-b-2 border-transparent transition-all ${
                  isScrolled ? 'hover:border-[#00B871]' : 'hover:border-white'
                }`}
              >
                {countryCode && <Flag code={countryCode} className="w-6 h-4 object-cover rounded-sm" />}
                <img
                  src={paymentLogo}
                  alt="Payment Method"
                  className="w-6 h-6 object-contain flex items-center justify-center rounded-md"
                  onError={(e) => {
                    console.error('Error loading payment logo:', paymentLogo);
                  }}
                />
                <span className={`font-semibold text-sm flex items-center justify-center ${
                  isScrolled ? 'text-gray-700' : 'text-white'
                }`}>{currency}</span>
                <svg className={`w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity ${
                  isScrolled ? 'text-[#00B871]' : 'text-white'
                }`} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 8L2 4h8L6 8z" fill="currentColor"/>
                </svg>
              </div>
            )}
          </div>

          {/* Mobile Right Section - Cookie Menu */}
          <div className="flex md:hidden items-center space-x-2">
            {showPreferences && (
              <div
                onClick={handlePreferencesClick}
                className={`flex items-center justify-center gap-2 py-2 px-3 cursor-pointer group relative border-b-2 border-transparent transition-all ${
                  isScrolled || isMenuOpen ? 'hover:border-[#00B871]' : 'hover:border-white'
                }`}
              >
                {countryCode && <Flag code={countryCode} className="w-5 h-3 object-cover rounded-sm" />}
                <img
                  src={paymentLogo}
                  alt="Payment Method"
                  className="w-5 h-5 object-contain flex items-center justify-center rounded-md"
                  onError={(e) => {
                    console.error('Error loading payment logo:', paymentLogo);
                  }}
                />
                <span className={`font-semibold text-xs flex items-center justify-center ${
                  isScrolled || isMenuOpen ? 'text-gray-700' : 'text-white'
                }`}>{currency}</span>
                <svg className={`w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity ${
                  isScrolled || isMenuOpen ? 'text-[#00B871]' : 'text-white'
                }`} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 8L2 4h8L6 8z" fill="currentColor"/>
                </svg>
              </div>
            )}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`transition-colors ${
                isScrolled || isMenuOpen ? 'text-gray-700' : 'text-white'
              }`}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t animate-fade-in">
            <nav className="flex flex-col space-y-4">
              <button
                onClick={() => scrollToSection('inicio')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                Inicio
              </button>
              <button
                onClick={() => scrollToSection('quienes-somos')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                ¿Quiénes Somos?
              </button>
              <button
                onClick={() => scrollToSection('ofertas')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                Ofertas
              </button>
              <button
                onClick={() => scrollToSection('testimonios')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                Testimonios
              </button>
              <button
                onClick={() => scrollToSection('faq')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                Preguntas Frecuentes
              </button>
              <button
                onClick={() => scrollToSection('contacto')}
                className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
              >
                Contacto
              </button>
              <div className="flex flex-col space-y-3 pt-4">
                <Link
                  to="/iniciar_sesion"
                  className="text-left text-gray-700 hover:text-[#00B871] font-medium transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registrar"
                  className="border border-[#00B871] text-[#00B871] px-4 py-2 rounded-lg hover:bg-[#00B871] hover:text-white transition-colors font-medium w-fit"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Registrarse
                </Link>
                <button
                  onClick={() => scrollToSection('contacto')}
                  className="bg-[#00B871] text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-md w-fit"
                >
                  Enviar remesa
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
    </>
  );
};

export default Header;