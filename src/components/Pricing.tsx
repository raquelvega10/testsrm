import React, { useState, useEffect } from 'react';
import { ChevronRight, Calculator } from 'lucide-react';
import { OfertaConCalculos, calcularOfertasConTasas, fetchTasasDeCambioByMoneda } from '../lib/ofertas';
import { getCookie } from '../lib/cookies';
import { getPaymentMethodMinimum } from '../lib/payment-methods';

interface PricingProps {
  ofertas?: OfertaConCalculos[];
}

const Pricing: React.FC<PricingProps> = ({ ofertas: propOfertas }) => {
  const [offers, setOffers] = useState<OfertaConCalculos[]>(propOfertas || []);
  const [currency, setCurrency] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [customCalculation, setCustomCalculation] = useState<OfertaConCalculos | null>(null);
  const [minimumLimit, setMinimumLimit] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('');

  useEffect(() => {
    const selectedCurrency = getCookie('selected_currency');
    const selectedPaymentMethod = getCookie('selected_payment_method');
    if (selectedCurrency) {
      setCurrency(selectedCurrency);
    }
    if (selectedPaymentMethod) {
      setPaymentMethod(selectedPaymentMethod);
      loadMinimumLimit(selectedPaymentMethod, selectedCurrency);
    }
  }, []);

  const loadMinimumLimit = async (method: string, curr: string) => {
    if (method && curr) {
      const limit = await getPaymentMethodMinimum(method, curr);
      setMinimumLimit(limit);
    }
  };

  useEffect(() => {
    if (propOfertas) {
      console.log('📊 Pricing - Received propOfertas:', propOfertas);
      setOffers(propOfertas);
    }
  }, [propOfertas]);

  useEffect(() => {
    const handleCookiesUpdate = () => {
      const selectedCurrency = getCookie('selected_currency');
      const selectedPaymentMethod = getCookie('selected_payment_method');
      if (selectedCurrency) {
        setCurrency(selectedCurrency);
      }
      if (selectedPaymentMethod) {
        setPaymentMethod(selectedPaymentMethod);
        loadMinimumLimit(selectedPaymentMethod, selectedCurrency);
      }
    };

    window.addEventListener('cookiesUpdated', handleCookiesUpdate);
    return () => window.removeEventListener('cookiesUpdated', handleCookiesUpdate);
  }, []);

  const handleCustomAmountChange = async (value: string) => {
    setCustomAmount(value);
    const amount = parseFloat(value);

    if (!isNaN(amount) && amount > 0 && currency) {
      const tasas = await fetchTasasDeCambioByMoneda(currency);
      const customOffer: OfertaConCalculos = {
        id: 0,
        nombre: 'Envío Personalizado',
        moneda: currency,
        precio: value,
        descripcion: 'Monto personalizado según tus necesidades',
        orden: 999,
        updated_at: new Date().toISOString(),
        efectivo_cup: 0,
        efectivo_usd: 0,
        transferencia_cup: 0,
        transferencia_usd_tc: 0,
        transferencia_mlc: 0
      };

      const calculated = calcularOfertasConTasas([customOffer], tasas);
      setCustomCalculation(calculated[0] || null);
    } else {
      setCustomCalculation(null);
    }
  };

  const getPopularIndex = () => {
    if (offers.length === 0) return -1;
    return Math.floor(offers.length / 2);
  };

  return (
    <section id="ofertas" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Nuestras <span className="text-[#00B871]">Ofertas</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Elige la oferta que mejor se adapte a tus necesidades de remesa. Todas incluyen seguimiento y soporte.
          </p>
        </div>

        {offers.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
            {offers.map((offer, index) => {
              const isPopular = index === getPopularIndex();
              return (
                <div
                  key={offer.id}
                  className={`relative rounded-2xl shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${
                    isPopular
                      ? 'bg-gradient-to-br from-[#00B871] to-green-600 text-white scale-105'
                      : 'bg-white hover:shadow-xl'
                  } animate-fade-in-delay`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {isPopular && (
                    <div className="absolute -top-3 right-6">
                      <span className="bg-white text-[#00B871] px-4 py-1 rounded-full text-xs font-bold shadow-md">
                        Más Solicitada
                      </span>
                    </div>
                  )}

                  <div className="p-8 min-h-[400px] flex flex-col">
                    <div className="mb-6">
                      <h3 className={`text-xl font-bold mb-2 ${isPopular ? 'text-white' : 'text-gray-900'}`}>
                        {offer.nombre}
                      </h3>
                      <div className="flex items-baseline mb-1">
                        <span className={`text-4xl font-bold ${isPopular ? 'text-white' : 'text-gray-900'}`}>
                          {offer.precio}
                        </span>
                        <span className={`ml-2 text-sm font-bold ${isPopular ? 'text-white' : 'text-gray-900'}`}>
                          {currency}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => window.location.href = `/checkout?offer=${encodeURIComponent(offer.nombre)}&amount=${encodeURIComponent(offer.precio)}&currency=${encodeURIComponent(currency)}`}
                      className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 mb-6 ${
                        isPopular
                          ? 'bg-white text-[#00B871] hover:bg-gray-100 shadow-md'
                          : 'bg-[#00B871] text-white hover:bg-green-700'
                      }`}
                    >
                      Seleccionar Oferta →
                    </button>

                    <div className={`text-sm mb-4 font-medium ${isPopular ? 'text-white' : 'text-gray-700'}`}>
                      {offer.descripcion}
                    </div>

                    <div className="space-y-4 flex-1">
                      <div>
                        <div className={`text-base font-semibold mb-2 ${isPopular ? 'text-white' : 'text-gray-800'}`}>
                          Efectivo:
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-white' : 'text-[#00B871]'}`} />
                          <div className="flex-1">
                            <div className={`text-base ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                              {offer.efectivo_cup.toLocaleString()} CUP
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-white' : 'text-[#00B871]'}`} />
                          <div className="flex-1">
                            <div className={`text-base ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                              ${offer.efectivo_usd.toFixed(2)} USD
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className={`text-base font-semibold mb-2 ${isPopular ? 'text-white' : 'text-gray-800'}`}>
                          Transferencia:
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-white' : 'text-[#00B871]'}`} />
                          <div className="flex-1">
                            <div className={`text-base ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                              {offer.transferencia_cup.toLocaleString()} CUP
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-white' : 'text-[#00B871]'}`} />
                          <div className="flex-1">
                            <div className={`text-base ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                              ${offer.transferencia_usd_tc.toFixed(2)} Tarjeta Clásica
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-white' : 'text-[#00B871]'}`} />
                          <div className="flex-1">
                            <div className={`text-base ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                              ${offer.transferencia_mlc.toFixed(2)} MLC
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className={`text-base font-bold ${isPopular ? 'text-white' : 'text-gray-800'}`}>
                          Seguimiento en tiempo real
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No hay ofertas disponibles para la moneda seleccionada.</p>
          </div>
        )}

        {currency && (
          <div className="max-w-6xl mx-auto mt-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Envío Personalizado</h3>
                <p className="text-gray-600">
                  Ingresa el monto que deseas enviar y calcula automáticamente los valores de cambio
                </p>
              </div>

              <div className="max-w-md mx-auto mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Monto a enviar ({currency})
                </label>
                <input
                  type="number"
                  min={minimumLimit}
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => handleCustomAmountChange(e.target.value)}
                  placeholder={`Mínimo: ${minimumLimit} ${currency}`}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 text-gray-900 font-semibold text-lg focus:outline-none focus:border-[#00B871] transition-colors"
                />
                {minimumLimit > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    Límite mínimo para {paymentMethod}: {minimumLimit} {currency}
                  </p>
                )}
              </div>

              {customCalculation && parseFloat(customAmount) >= minimumLimit && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <h4 className="font-semibold text-gray-800 text-base mb-3">
                        Efectivo:
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                          <div className="flex-1">
                            <div className="text-base text-gray-600">
                              {customCalculation.efectivo_cup.toLocaleString()} CUP
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                          <div className="flex-1">
                            <div className="text-base text-gray-600">
                              ${customCalculation.efectivo_usd.toFixed(2)} USD
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <h4 className="font-semibold text-gray-800 text-base mb-3">
                        Transferencia:
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                          <div className="flex-1">
                            <div className="text-base text-gray-600">
                              {customCalculation.transferencia_cup.toLocaleString()} CUP
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                          <div className="flex-1">
                            <div className="text-base text-gray-600">
                              ${customCalculation.transferencia_usd_tc.toFixed(2)} Tarjeta Clásica
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <ChevronRight className="w-5 h-5 flex-shrink-0 text-[#00B871]" />
                          <div className="flex-1">
                            <div className="text-base text-gray-600">
                              ${customCalculation.transferencia_mlc.toFixed(2)} MLC
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => window.location.href = `/checkout?offer=${encodeURIComponent('Envío Personalizado')}&amount=${encodeURIComponent(customAmount)}&currency=${encodeURIComponent(currency)}`}
                    className="w-full bg-[#00B871] text-white py-3 px-6 rounded-lg font-semibold text-base hover:bg-green-700 transition-all duration-300 shadow-md"
                  >
                    Seleccionar Oferta →
                  </button>
                </div>
              )}

              {customAmount && parseFloat(customAmount) < minimumLimit && minimumLimit > 0 && (
                <div className="bg-red-50 border border-red-300 rounded-lg p-4 text-center">
                  <p className="text-red-700 font-semibold">
                    El monto debe ser al menos {minimumLimit} {currency}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Pricing;