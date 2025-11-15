import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, MapPin, CreditCard, Send, Check, ChevronRight } from 'lucide-react';
import { getAllProvinces, getMunicipalitiesByProvince, getServiceAvailability, Province, Municipality } from '../lib/provinces';
import { createRemittanceOrderWithLink } from '../lib/orders';
import { countries } from '../lib/countries';
import { getCookie } from '../lib/cookies';
import { supabase } from '../lib/supabase';
import { fetchOfertasByMoneda, fetchTasasDeCambioByMoneda, calcularOfertasConTasas, OfertaConCalculos } from '../lib/ofertas';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Modo edición
  const isEditMode = searchParams.get('edit') === 'true';
  const editOrderId = searchParams.get('orderId');

  // En modo edición, usar los parámetros de oferta, en modo normal usar offer/amount/currency
  const selectedOffer = isEditMode
    ? (searchParams.get('oferta') || searchParams.get('offer') || 'Oferta 1')
    : (searchParams.get('offer') || 'Oferta 1');
  const offerAmount = isEditMode
    ? (searchParams.get('importe') || searchParams.get('amount') || '')
    : (searchParams.get('amount') || '');
  const offerCurrency = isEditMode
    ? (searchParams.get('moneda_pago') || searchParams.get('currency') || '')
    : (searchParams.get('currency') || '');

  const [currentStep, setCurrentStep] = useState(1);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [availableServices, setAvailableServices] = useState<{efectivo: boolean, transferencia: boolean}>({efectivo: false, transferencia: false});
  const [loading, setLoading] = useState(false);
  const [offerData, setOfferData] = useState<OfertaConCalculos | null>(null);

  // Datos del formulario divididos por pasos
  const [senderData, setSenderData] = useState({
    nombre_completo: '',
    email: '',
    telefono_contacto: '',
    pais: ''
  });

  const [receiverData, setReceiverData] = useState({
    nombre_completo_receptor: '',
    carnet_identidad: '',
    numero_familiar: '',
    provincia: '',
    municipio: '',
    direccion: '',
    detalles: ''
  });

  const [paymentData, setPaymentData] = useState({
    metodo_cobro: '' as 'efectivo' | 'transferencia' | '',
    moneda_cobro: '',
    tarjeta: ''
  });

  const offers = {
    'Oferta 1': {
      zelle: '$110',
      efectivo: { euros: '80', usd: '100', cup: '40,500' },
      transferencia: { cup: '40,800', mlc: '213', tc: '100' }
    },
    'Oferta 2': {
      zelle: '$220',
      efectivo: { euros: '160', usd: '200', cup: '81,000' },
      transferencia: { cup: '81,600', mlc: '426', tc: '200' }
    },
    'Oferta 3': {
      zelle: '$324',
      efectivo: { euros: '240', usd: '300', cup: '121,500' },
      transferencia: { cup: '122,400', mlc: '639', tc: '300' }
    },
    'Envío Personalizado': null // Will be loaded from localStorage
  };

  // Load custom offer from localStorage if it's a custom order
  const [customOfferData, setCustomOfferData] = useState<any>(null);

  useEffect(() => {
    if (selectedOffer === 'Envío Personalizado') {
      const storedCustomOffer = localStorage.getItem('customOffer');
      if (storedCustomOffer) {
        const customOffer = JSON.parse(storedCustomOffer);
        setCustomOfferData(customOffer);
      }
    }
    loadOfferData();
  }, [selectedOffer]);

  // Cargar datos en modo edición
  useEffect(() => {
    if (isEditMode) {
      loadEditData();
    }
  }, [isEditMode]);

  const loadEditData = async () => {
    console.log('Loading edit data from params...');

    // Cargar datos desde los query params
    const pais = searchParams.get('pais') || '';
    setSenderData({
      nombre_completo: searchParams.get('nombre_completo') || '',
      email: searchParams.get('email') || '',
      telefono_contacto: searchParams.get('telefono_contacto') || '',
      pais
    });

    const provincia = searchParams.get('provincia') || '';
    const municipio = searchParams.get('municipio') || '';

    setReceiverData({
      nombre_completo_receptor: searchParams.get('nombre_completo_receptor') || '',
      carnet_identidad: searchParams.get('carnet_identidad') || '',
      numero_familiar: searchParams.get('numero_familiar') || '',
      provincia,
      municipio,
      direccion: searchParams.get('direccion') || '',
      detalles: searchParams.get('detalles') || ''
    });

    // Cargar municipios para la provincia seleccionada
    if (provincia) {
      const munis = await getMunicipalitiesByProvince(provincia);
      setMunicipalities(munis);

      // Cargar servicios disponibles para el municipio
      if (municipio) {
        const services = await getServiceAvailability(municipio);
        setAvailableServices(services);
      }
    }

    // Cargar datos de la oferta en modo edición
    const ofertaNombre = searchParams.get('oferta') || '';
    const monedaPago = searchParams.get('moneda_pago') || '';
    const importe = searchParams.get('importe') || '';

    console.log('Oferta en edición:', ofertaNombre, 'Moneda:', monedaPago, 'Importe:', importe);

    // Cargar oferta desde la base de datos
    if (ofertaNombre && monedaPago) {
      try {
        const ofertas = await fetchOfertasByMoneda(monedaPago);
        const tasas = await fetchTasasDeCambioByMoneda(monedaPago);
        const ofertasCalculadas = calcularOfertasConTasas(ofertas, tasas);

        const oferta = ofertasCalculadas.find(o => o.nombre === ofertaNombre);
        if (oferta) {
          setOfferData(oferta);
          console.log('Oferta cargada:', oferta);
        } else if (ofertaNombre === 'Envío Personalizado' && importe) {
          // Crear oferta personalizada
          const customOferta: OfertaConCalculos = {
            id: 0,
            nombre: 'Envío Personalizado',
            moneda: monedaPago,
            precio: importe,
            descripcion: 'Monto personalizado',
            orden: 999,
            updated_at: new Date().toISOString(),
            efectivo_cup: 0,
            efectivo_usd: 0,
            transferencia_cup: 0,
            transferencia_usd_tc: 0,
            transferencia_mlc: 0
          };
          const calculated = calcularOfertasConTasas([customOferta], tasas);
          setOfferData(calculated[0]);
          console.log('Oferta personalizada creada:', calculated[0]);
        }
      } catch (error) {
        console.error('Error loading offer in edit mode:', error);
      }
    }

    // Determinar el tipo de pago
    const metodoCobro = searchParams.get('metodo_cobro') || '';
    const paymentType = metodoCobro.startsWith('efectivo') ? 'efectivo' :
                       metodoCobro.startsWith('transferencia') ? 'transferencia' : '';

    setPaymentData({
      metodo_cobro: paymentType as 'efectivo' | 'transferencia' | '',
      moneda_cobro: `${searchParams.get('monedas_cobro')} - ${searchParams.get('importe_cobrar')}`,
      tarjeta: searchParams.get('tarjeta') || ''
    });

    console.log('Edit data loaded successfully');
  };

  const loadOfferData = async () => {
    const currency = offerCurrency || getCookie('selected_currency') || 'USD';
    try {
      const ofertas = await fetchOfertasByMoneda(currency);
      const tasas = await fetchTasasDeCambioByMoneda(currency);
      const ofertasCalculadas = calcularOfertasConTasas(ofertas, tasas);

      const oferta = ofertasCalculadas.find(o => o.nombre === selectedOffer);
      if (oferta) {
        setOfferData(oferta);
      } else if (selectedOffer === 'Envío Personalizado' && offerAmount) {
        const customOferta: OfertaConCalculos = {
          id: 0,
          nombre: 'Envío Personalizado',
          moneda: currency,
          precio: offerAmount,
          descripcion: 'Monto personalizado',
          orden: 999,
          updated_at: new Date().toISOString(),
          efectivo_cup: 0,
          efectivo_usd: 0,
          transferencia_cup: 0,
          transferencia_usd_tc: 0,
          transferencia_mlc: 0
        };
        const calculated = calcularOfertasConTasas([customOferta], tasas);
        setOfferData(calculated[0]);
      }
    } catch (error) {
      console.error('Error loading offer data:', error);
    }
  };

  const currentOffer = selectedOffer === 'Envío Personalizado' && customOfferData 
    ? customOfferData 
    : offers[selectedOffer as keyof typeof offers] || offers['Oferta 1'];

  useEffect(() => {
    console.log('🚀 Checkout component mounted, loading provinces...');
    console.log('🔧 Environment check:');
    console.log('- VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL ? 'SET' : 'NOT SET');
    console.log('- VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET');
    loadProvinces();

    // Load country from cookie
    const countryFromCookie = getCookie('selected_country');
    if (countryFromCookie) {
      const country = countries.find(c => c.name === countryFromCookie);
      if (country) {
        setSenderData(prev => ({ ...prev, pais: country.code }));
      }
    } else {
      // Default to US if no cookie
      setSenderData(prev => ({ ...prev, pais: 'US' }));
    }
  }, []);

  useEffect(() => {
    if (receiverData.provincia) {
      loadMunicipalities(receiverData.provincia);
    }
  }, [receiverData.provincia]);

  useEffect(() => {
    if (receiverData.municipio) {
      loadServiceAvailability(receiverData.municipio);
    }
  }, [receiverData.municipio]);

  const loadProvinces = async () => {
    console.log('🔄 Starting loadProvinces function...');
    setLoading(true);
    
    try {
      console.log('📞 Calling getAllProvinces...');
      const fetchedProvinces = await getAllProvinces();
      console.log('📥 Received provinces:', fetchedProvinces);
      console.log('📊 Provinces count:', fetchedProvinces.length);
      
      setProvinces(fetchedProvinces);
      console.log('✅ Provinces state updated');
    } catch (error) {
      console.error('💥 Error in loadProvinces:', error);
    } finally {
      setLoading(false);
      console.log('🏁 loadProvinces completed');
    }
  };

  const loadMunicipalities = async (provinciaName: string) => {
    const fetchedMunicipalities = await getMunicipalitiesByProvince(provinciaName);
    setMunicipalities(fetchedMunicipalities);
    setReceiverData(prev => ({ ...prev, municipio: '' }));
    setPaymentData({ metodo_cobro: '', moneda_cobro: '' });
  };

  const loadServiceAvailability = async (municipioName: string) => {
    const services = await getServiceAvailability(municipioName);
    if (services) {
      setAvailableServices({
        efectivo: services.efectivo,
        transferencia: services.transferencia
      });
    } else {
      setAvailableServices({
        efectivo: true,
        transferencia: true
      });
    }
    setPaymentData({ metodo_cobro: '', moneda_cobro: '' });
  };

  const handleSenderChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSenderData(prev => ({ ...prev, [name]: value }));
  };

  const handleReceiverChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReceiverData(prev => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
    
    // Reset tarjeta when changing method
    if (name === 'metodo_cobro') {
      setPaymentData(prev => ({ ...prev, tarjeta: '' }));
    }
  };

  const handleTarjetaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setPaymentData(prev => ({ ...prev, tarjeta: value }));
  };

  const getAvailableCurrencies = () => {
    if (!offerData) return [];

    if (paymentData.metodo_cobro === 'efectivo') {
      return [
        { value: `CUP - ${offerData.efectivo_cup}`, label: `CUP (${offerData.efectivo_cup.toLocaleString()})` },
        { value: `USD - ${offerData.efectivo_usd}`, label: `USD ($${offerData.efectivo_usd.toFixed(2)})` }
      ];
    } else if (paymentData.metodo_cobro === 'transferencia') {
      return [
        { value: `CUP - ${offerData.transferencia_cup}`, label: `CUP (${offerData.transferencia_cup.toLocaleString()})` },
        { value: `USD_TC - ${offerData.transferencia_usd_tc}`, label: `Tarjeta Clásica ($${offerData.transferencia_usd_tc.toFixed(2)})` },
        { value: `MLC - ${offerData.transferencia_mlc}`, label: `MLC ($${offerData.transferencia_mlc.toFixed(2)})` }
      ];
    }
    return [];
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return senderData.nombre_completo && senderData.email && senderData.telefono_contacto && senderData.pais;
      case 2:
        return receiverData.nombre_completo_receptor && receiverData.carnet_identidad && 
               receiverData.numero_familiar && receiverData.provincia && receiverData.municipio && 
               receiverData.direccion;
      case 3:
        const basicValidation = paymentData.metodo_cobro && paymentData.moneda_cobro;
        if (paymentData.metodo_cobro === 'transferencia') {
          return basicValidation && paymentData.tarjeta;
        }
        return basicValidation;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;
    if (!offerData) {
      console.error('Error: No se pudo cargar la información de la oferta.');
      return;
    }

    setLoading(true);

    try {
      // Extract payment method and currency from selected option
      const [monedaCobro, importeCobroStr] = paymentData.moneda_cobro.split(' - ');
      const importeCobrar = parseFloat(importeCobroStr);

      // Get payment method from cookie
      const metodoPago = getCookie('selected_payment_method') || 'Zelle';
      const monedaPagoFromCookie = searchParams.get('moneda_pago') || getCookie('selected_currency') || offerData.moneda;

      // Build metodo_cobro based on type and currency
      const metodoCobro = paymentData.metodo_cobro === 'efectivo'
        ? `efectivo_${monedaCobro.toLowerCase()}`
        : monedaCobro === 'USD_TC'
          ? 'transferencia_usd_tc'
          : `transferencia_${monedaCobro.toLowerCase()}`;

      const orderData = {
        oferta: searchParams.get('oferta') || offerData.nombre,
        fullname_remitente: senderData.nombre_completo,
        correo_remitente: senderData.email,
        numero_remitente: parseInt(senderData.telefono_contacto),
        pais_remitente: countries.find(c => c.code === senderData.pais)?.name || 'Estados Unidos',
        metodo_pago: metodoPago,
        moneda_pago: monedaPagoFromCookie,
        fullname_receptor: receiverData.nombre_completo_receptor,
        carnet_receptor: parseInt(receiverData.carnet_identidad),
        contacto_receptor: parseInt(receiverData.numero_familiar),
        provincia: receiverData.provincia,
        municipio: receiverData.municipio,
        direccion: receiverData.direccion,
        detalles: receiverData.detalles || '',
        metodo_cobro: metodoCobro,
        monedas_cobro: monedaCobro,
        importe: parseFloat(offerData.precio),
        importe_cobrar: importeCobrar,
        tarjeta: paymentData.metodo_cobro === 'transferencia' ? parseInt(paymentData.tarjeta) : null
      };

      if (isEditMode && editOrderId) {
        // Modo edición - actualizar orden existente
        console.log('Updating order:', orderData);

        // Verificar que el email coincida antes de actualizar (seguridad)
        const { data: existingOrder, error: fetchError } = await supabase
          .from('pedido_remesas')
          .select('correo_remitente, estado')
          .eq('id_pedido', parseInt(editOrderId))
          .single();

        if (fetchError || !existingOrder) {
          console.error('Error fetching order:', fetchError);
          alert('No se pudo encontrar la orden.');
          return;
        }

        if (existingOrder.correo_remitente !== senderData.email) {
          console.error('Email mismatch - security check failed');
          alert('No tienes permiso para editar esta orden.');
          return;
        }

        if (existingOrder.estado !== 'pendiente') {
          alert('Solo puedes editar órdenes pendientes.');
          return;
        }

        const { error } = await supabase
          .from('pedido_remesas')
          .update(orderData)
          .eq('id_pedido', parseInt(editOrderId))
          .eq('estado', 'pendiente')
          .eq('correo_remitente', senderData.email);

        if (error) {
          console.error('Error updating order:', error);
          console.error('Error details:', JSON.stringify(error, null, 2));
          alert('Error al actualizar la orden. Por favor intenta de nuevo.');
          return;
        }

        console.log('Order updated successfully');

        // Obtener el link de seguimiento de la orden original
        const { data: orderLink } = await supabase
          .from('pedido_remesas')
          .select('link')
          .eq('id_pedido', parseInt(editOrderId))
          .single();

        if (orderLink?.link) {
          navigate(`/remesa-exitosa?link=${encodeURIComponent(orderLink.link)}&email=${encodeURIComponent(senderData.email)}&updated=true`);
        } else {
          navigate('/seguimiento');
        }
      } else {
        // Modo creación - crear nueva orden
        const trackingId = `RM${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const trackingLink = `https://www.rmoneyglobal.com/seguimiento?id=${trackingId}`;

        const newOrderData = {
          ...orderData,
          link: trackingLink,
          estado: 'pendiente'
        };

        console.log('Creating order:', newOrderData);

        const { data, error } = await supabase
          .from('pedido_remesas')
          .insert([newOrderData])
          .select()
          .single();

        if (error) {
          console.error('Error creating order:', error);
          console.error('Error details:', JSON.stringify(error, null, 2));
          return;
        }

        if (data) {
          console.log('Order created successfully:', data);
          navigate(`/remesa-exitosa?link=${encodeURIComponent(trackingLink)}&email=${encodeURIComponent(senderData.email)}`);
        } else {
          console.error('No data returned after creating order');
        }
      }
    } catch (error) {
      console.error('Error creating order:', error);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, title: 'Datos del Remitente', icon: User },
    { number: 2, title: 'Datos del Receptor', icon: MapPin },
    { number: 3, title: 'Método de Cobro', icon: CreditCard }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">Solicitud de Remesa</h1>
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-[#00B871] hover:text-green-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Volver al inicio
            </button>
            <div className="flex items-center">
              <img
                src="/logo png.png"
                alt="RMoney Logo"
                className="h-12 w-auto"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Resumen de la oferta */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedOffer}</h3>
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-4xl font-bold text-gray-900">
                    {offerData?.precio || offerAmount}
                  </span>
                  <span className="ml-2 text-sm font-bold text-gray-900">
                    {offerData?.moneda || offerCurrency}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{offerData?.descripcion || 'Resumen de tu remesa'}</p>
              </div>

              {offerData && (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h5 className="font-semibold text-gray-800 text-base mb-3">
                      Efectivo:
                    </h5>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                        <div className="flex-1">
                          <div className="text-base text-gray-600">
                            {offerData.efectivo_cup.toLocaleString()} CUP
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                        <div className="flex-1">
                          <div className="text-base text-gray-600">
                            ${offerData.efectivo_usd.toFixed(2)} USD
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h5 className="font-semibold text-gray-800 text-base mb-3">
                      Transferencia:
                    </h5>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                        <div className="flex-1">
                          <div className="text-base text-gray-600">
                            {offerData.transferencia_cup.toLocaleString()} CUP
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                        <div className="flex-1">
                          <div className="text-base text-gray-600">
                            ${offerData.transferencia_usd_tc.toFixed(2)} Tarjeta Clásica
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                        <div className="flex-1">
                          <div className="text-base text-gray-600">
                            ${offerData.transferencia_mlc.toFixed(2)} MLC
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-yellow-800 font-semibold text-xs text-center">
                      Transferencia garantizada en 24 horas
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Formularios */}
          <div className="lg:col-span-2">
            {/* Progress Steps */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                {steps.map((step, index) => (
                  <div key={step.number} className="flex items-center">
                    <div className={`flex items-center justify-center w-6 h-6 rounded-full border-2 ${
                      currentStep >= step.number 
                        ? 'bg-[#00B871] border-[#00B871] text-white' 
                        : 'border-gray-300 text-gray-500'
                    }`}>
                      {currentStep > step.number ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <step.icon className="w-3 h-3" />
                      )}
                    </div>
                    <div className="ml-2">
                      <div className={`text-sm font-medium ${
                        currentStep >= step.number ? 'text-[#00B871]' : 'text-gray-500'
                      }`}>
                        Paso {step.number}
                      </div>
                      <div className={`text-xs ${
                        currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        {step.title}
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-4 ${
                        currentStep > step.number ? 'bg-[#00B871]' : 'bg-gray-300'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Form Container */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="relative">
                <div 
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${(currentStep - 1) * 100}%)` }}
                >
                  {/* Paso 1: Datos del Remitente */}
                  <div className="w-full flex-shrink-0 p-3">
                    <div className="flex items-center mb-4">
                      <User className="w-5 h-5 text-[#00B871] mr-2" />
                      <h2 className="text-base font-bold text-gray-900">Datos del Remitente</h2>
                    </div>
                    
                    <div className="space-y-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre completo *
                        </label>
                        <input
                          type="text"
                          name="nombre_completo"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                          value={senderData.nombre_completo}
                          onChange={handleSenderChange}
                          placeholder="Tu nombre y apellidos"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          País de residencia *
                        </label>
                        <select
                          name="pais"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] bg-white"
                          value={senderData.pais}
                          onChange={handleSenderChange}
                        >
                          {countries.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Correo electrónico *
                        </label>
                        <input
                          type="email"
                          name="email"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                          value={senderData.email}
                          onChange={handleSenderChange}
                          placeholder="tu@email.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Número de contacto *
                        </label>
                        <input
                          type="tel"
                          name="telefono_contacto"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                          value={senderData.telefono_contacto}
                          onChange={handleSenderChange}
                          placeholder="+1 (305) 123-4567"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Paso 2: Datos del Receptor */}
                  <div className="w-full flex-shrink-0 p-3">
                    <div className="flex items-center mb-4">
                      <MapPin className="w-5 h-5 text-[#00B871] mr-2" />
                      <h2 className="text-base font-bold text-gray-900">Datos del Receptor en Cuba</h2>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nombre completo *
                          </label>
                          <input
                            type="text"
                            name="nombre_completo_receptor"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                            value={receiverData.nombre_completo_receptor}
                            onChange={handleReceiverChange}
                            placeholder="Nombre del receptor"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Carnet de identidad *
                          </label>
                          <input
                            type="text"
                            name="carnet_identidad"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                            value={receiverData.carnet_identidad}
                            onChange={handleReceiverChange}
                            placeholder="12345678901"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Número de contacto en Cuba *
                        </label>
                        <input
                          type="tel"
                          name="numero_familiar"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                          value={receiverData.numero_familiar}
                          onChange={handleReceiverChange}
                          placeholder="+53 5123 4567"
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Provincia *
                          </label>
                          <select
                            name="provincia"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] bg-white"
                            value={receiverData.provincia}
                            onChange={handleReceiverChange}
                          >
                            <option value="">Seleccionar provincia</option>
                            {provinces.map((province, index) => (
                              <option key={`provincia-${province.id_provincia}-${index}`} value={province.nombre || ''}>
                                {province.nombre || `Provincia ${province.id_provincia}`}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Municipio *
                          </label>
                          <select
                            name="municipio"
                            required
                            disabled={!receiverData.provincia}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] bg-white disabled:bg-gray-100"
                            value={receiverData.municipio}
                            onChange={handleReceiverChange}
                          >
                            <option value="">Seleccionar municipio</option>
                            {municipalities.map((municipality, index) => (
                              <option key={`municipio-${municipality.id_municipio}-${index}`} value={municipality.nombre || ''}>
                                {municipality.nombre || `Municipio ${municipality.id_municipio}`}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dirección completa *
                        </label>
                        <textarea
                          name="direccion"
                          required
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] resize-none"
                          value={receiverData.direccion}
                          onChange={handleReceiverChange}
                          placeholder="Calle, número, entre calles, reparto, etc."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Detalles adicionales (opcional)
                        </label>
                        <textarea
                          name="detalles"
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] resize-none"
                          value={receiverData.detalles}
                          onChange={handleReceiverChange}
                          placeholder="Cualquier detalle importante que debamos saber..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Paso 3: Método de Cobro */}
                  <div className="w-full flex-shrink-0 p-3">
                    <div className="flex items-center mb-4">
                      <CreditCard className="w-5 h-5 text-[#00B871] mr-2" />
                      <h2 className="text-base font-bold text-gray-900">Método de Cobro</h2>
                    </div>
                    
                    <div className="space-y-2">
                      {receiverData.municipio && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Método de cobro *
                            </label>
                            <select
                              name="metodo_cobro"
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] bg-white"
                              value={paymentData.metodo_cobro}
                              onChange={handlePaymentChange}
                            >
                              <option value="">Seleccionar método</option>
                              {availableServices.efectivo && (
                                <option value="efectivo">💰 Efectivo</option>
                              )}
                              {availableServices.transferencia && (
                                <option value="transferencia">💳 Transferencia</option>
                              )}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Moneda de cobro *
                            </label>
                            <select
                              name="moneda_cobro"
                              required
                              disabled={!paymentData.metodo_cobro}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871] bg-white disabled:bg-gray-100"
                              value={paymentData.moneda_cobro}
                              onChange={handlePaymentChange}
                            >
                              <option value="">Seleccionar moneda</option>
                              {getAvailableCurrencies().map(currency => (
                                <option key={currency.value} value={currency.value}>
                                  {currency.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          {paymentData.metodo_cobro === 'transferencia' && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tarjeta bancaria *
                              </label>
                              <input
                                type="text"
                                name="tarjeta"
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                                value={paymentData.tarjeta}
                                onChange={handleTarjetaChange}
                                placeholder="Número de tarjeta bancaria"
                              />
                            </div>
                          )}

                          {paymentData.metodo_cobro && paymentData.moneda_cobro && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                              <h4 className="font-semibold text-green-800 mb-1 text-sm">Resumen del cobro:</h4>
                              <div className="text-sm text-green-700">
                                <p><strong>Método:</strong> {paymentData.metodo_cobro === 'efectivo' ? 'Efectivo' : 'Transferencia'}</p>
                                <p><strong>Moneda:</strong> {paymentData.moneda_cobro}</p>
                                {paymentData.metodo_cobro === 'transferencia' && paymentData.tarjeta && (
                                  <p><strong>Tarjeta:</strong> {paymentData.tarjeta}</p>
                                )}
                                <p><strong>Municipio:</strong> {receiverData.municipio}</p>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {!receiverData.municipio && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <p className="text-yellow-800 text-sm">
                            Por favor completa los datos del receptor en el paso anterior para ver los métodos de cobro disponibles.
                          </p>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="bg-gray-50 px-4 py-3 flex justify-between items-center">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Anterior
                </button>

                <div className="flex items-center space-x-2">
                  {steps.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full ${
                        currentStep > index + 1 ? 'bg-[#00B871]' : currentStep === index + 1 ? 'bg-[#00B871]' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>

                {currentStep < 3 ? (
                  <button
                    onClick={nextStep}
                    disabled={!validateStep(currentStep)}
                    className="flex items-center px-3 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    Siguiente
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={loading || !validateStep(3)}
                    className="flex items-center px-3 py-2 bg-gradient-to-r from-[#00B871] to-green-600 text-white rounded-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg text-sm"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                        Procesando...
                      </>
                    ) : (
                      <>
                        <Send className="w-3 h-3 mr-2" />
                        {isEditMode ? 'Guardar cambios' : 'Enviar remesa'}
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;