import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import About from '../components/About';
import Benefits from '../components/Benefits';
import LoginBenefits from '../components/LoginBenefits';
import Pricing from '../components/Pricing';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import InitialLoadingScreen from '../components/InitialLoadingScreen';
import LoadingScreen from '../components/LoadingScreen';
import CountryPaymentModal from '../components/CountryPaymentModal';
import WhatsAppButton from '../components/WhatsAppButton';
import { getCookie } from '../lib/cookies';
import { fetchOfertasByMoneda, fetchTasasDeCambioByMoneda, calcularOfertasConTasas, OfertaConCalculos } from '../lib/ofertas';
import { loadSocialMediaSettings, loadContactSettings, SocialMediaSettings, ContactSettings } from '../lib/settings-loader';

const LandingPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [isUpdatingData, setIsUpdatingData] = useState(false);
  const [ofertas, setOfertas] = useState<OfertaConCalculos[]>([]);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [socialMedia, setSocialMedia] = useState<SocialMediaSettings | null>(null);
  const [contactInfo, setContactInfo] = useState<ContactSettings | null>(null);
  const sectionsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const checkCookiesAndLoad = async () => {
      const selectedCountry = getCookie('selected_country');
      const selectedPaymentMethod = getCookie('selected_payment_method');
      const selectedCurrency = getCookie('selected_currency');

      const hasPreferences = selectedCountry && selectedPaymentMethod && selectedCurrency;

      if (!hasPreferences) {
        await new Promise(resolve => setTimeout(resolve, 6000));
        setIsLoading(false);
        setShowModal(true);
      } else {
        setIsReturningUser(true);
        const [ofertasData, tasasData, socialSettings, contactSettings] = await Promise.all([
          selectedCurrency ? fetchOfertasByMoneda(selectedCurrency) : Promise.resolve([]),
          selectedCurrency ? fetchTasasDeCambioByMoneda(selectedCurrency) : Promise.resolve([]),
          loadSocialMediaSettings(),
          loadContactSettings()
        ]);

        console.log('🔄 Returning user - Selected currency:', selectedCurrency);
        console.log('🔄 Returning user - Ofertas data:', ofertasData);
        console.log('🔄 Returning user - Tasas data:', tasasData);

        if (selectedCurrency && ofertasData.length > 0) {
          const ofertasConCalculos = calcularOfertasConTasas(ofertasData, tasasData);
          console.log('🔄 Returning user - Ofertas con cálculos:', ofertasConCalculos);
          setOfertas(ofertasConCalculos);
        } else {
          console.log('⚠️ Returning user - No ofertas:', { selectedCurrency, ofertasLength: ofertasData.length });
        }

        setSocialMedia(socialSettings);
        setContactInfo(contactSettings);
        if (socialSettings?.whatsapp) {
          setWhatsappUrl(socialSettings.whatsapp);
        }

        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);
      }
      setInitialCheckDone(true);
    };

    if (!initialCheckDone) {
      checkCookiesAndLoad();
    }
  }, [initialCheckDone]);

  useEffect(() => {
    const updateDataFromCookies = async () => {
      const selectedCurrency = getCookie('selected_currency');
      if (selectedCurrency && initialCheckDone) {
        console.log('🔔 Cookie update event - Currency:', selectedCurrency);
        const [ofertasData, tasasData, socialSettings, contactSettings] = await Promise.all([
          fetchOfertasByMoneda(selectedCurrency),
          fetchTasasDeCambioByMoneda(selectedCurrency),
          loadSocialMediaSettings(),
          loadContactSettings()
        ]);
        console.log('🔔 Cookie update event - Ofertas:', ofertasData);
        const ofertasConCalculos = calcularOfertasConTasas(ofertasData, tasasData);
        console.log('🔔 Cookie update event - Calculated:', ofertasConCalculos);
        setOfertas(ofertasConCalculos);
        setSocialMedia(socialSettings);
        setContactInfo(contactSettings);
        if (socialSettings?.whatsapp) {
          setWhatsappUrl(socialSettings.whatsapp);
        }
      }
    };

    const handleCookieUpdate = () => {
      updateDataFromCookies();
    };

    window.addEventListener('cookiesUpdated', handleCookieUpdate);

    return () => {
      window.removeEventListener('cookiesUpdated', handleCookieUpdate);
    };
  }, [initialCheckDone]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-animate');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      }
    );

    sectionsRef.current.forEach((section) => {
      if (section) {
        observer.observe(section);
      }
    });

    return () => {
      sectionsRef.current.forEach((section) => {
        if (section) {
          observer.unobserve(section);
        }
      });
    };
  }, [isLoading, showModal, hasConfirmed]);

  const handleModalConfirm = async () => {
    setShowModal(false);
    setIsUpdatingData(true);

    const selectedCurrency = getCookie('selected_currency');
    const [ofertasData, tasasData, socialSettings, contactSettings] = await Promise.all([
      selectedCurrency ? fetchOfertasByMoneda(selectedCurrency) : Promise.resolve([]),
      selectedCurrency ? fetchTasasDeCambioByMoneda(selectedCurrency) : Promise.resolve([]),
      loadSocialMediaSettings(),
      loadContactSettings()
    ]);

    console.log('💰 Selected currency:', selectedCurrency);
    console.log('📦 Ofertas data:', ofertasData);
    console.log('📊 Tasas data:', tasasData);

    if (selectedCurrency && ofertasData.length > 0) {
      const ofertasConCalculos = calcularOfertasConTasas(ofertasData, tasasData);
      console.log('🧮 Ofertas con cálculos:', ofertasConCalculos);
      setOfertas(ofertasConCalculos);
    } else {
      console.log('⚠️ No ofertas to display:', { selectedCurrency, ofertasLength: ofertasData.length });
    }

    setSocialMedia(socialSettings);
    setContactInfo(contactSettings);
    if (socialSettings?.whatsapp) {
      setWhatsappUrl(socialSettings.whatsapp);
    }

    window.dispatchEvent(new Event('cookiesUpdated'));
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsUpdatingData(false);
    setHasConfirmed(true);
  };

  if (isLoading) {
    if (isReturningUser) {
      return <LoadingScreen message="Bienvenido a RMoney..." />;
    }
    return <InitialLoadingScreen />;
  }

  if (isUpdatingData) {
    return <LoadingScreen message="Actualizando datos..." />;
  }

  if (showModal && !hasConfirmed) {
    return (
      <CountryPaymentModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleModalConfirm}
        allowClose={false}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <div ref={(el) => sectionsRef.current[0] = el}>
        <About />
      </div>
      <div ref={(el) => sectionsRef.current[1] = el}>
        <LoginBenefits />
      </div>
      <div ref={(el) => sectionsRef.current[2] = el}>
        <Pricing ofertas={ofertas} />
      </div>
      <div ref={(el) => sectionsRef.current[3] = el}>
        <Testimonials />
      </div>
      <div ref={(el) => sectionsRef.current[4] = el}>
        <FAQ />
      </div>
      <div ref={(el) => sectionsRef.current[5] = el}>
        <Contact contactInfo={contactInfo || undefined} />
      </div>
      <Footer socialMedia={socialMedia || undefined} contactInfo={contactInfo || undefined} />
      <WhatsAppButton preloadedUrl={whatsappUrl} />
    </div>
  );
};

export default LandingPage;