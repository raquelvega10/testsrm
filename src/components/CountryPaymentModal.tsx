import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { fetchCountries, fetchPaymentMethods, fetchCurrencies, Country, PaymentMethod, Currency } from '../lib/country-payment-api';
import { getCookie, setCookie } from '../lib/cookies';

interface CountryPaymentModalProps {
  onClose: () => void;
  isOpen?: boolean;
  onConfirm?: () => void;
  allowClose?: boolean;
}

const CountryPaymentModal: React.FC<CountryPaymentModalProps> = ({ onClose, onConfirm, allowClose = true }) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCountries();
    loadInitialValues();
  }, []);

  const loadCountries = async () => {
    try {
      setLoading(true);
      const data = await fetchCountries();
      setCountries(data);
      setError('');
    } catch (err) {
      setError('Error al cargar los países. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadInitialValues = async () => {
    const savedCountry = getCookie('selected_country');
    const savedPaymentMethod = getCookie('selected_payment_method');
    const savedCurrency = getCookie('selected_currency');

    if (savedCountry) {
      setSelectedCountry(savedCountry);
      const countriesData = await fetchCountries();
      const country = countriesData.find((c) => c.nombre === savedCountry);

      if (country && savedPaymentMethod) {
        const methods = await fetchPaymentMethods(country.nombre, country.nombre_continente);
        setPaymentMethods(methods);
        setSelectedPaymentMethod(savedPaymentMethod);

        if (savedCurrency) {
          const currenciesData = await fetchCurrencies(savedPaymentMethod);
          setCurrencies(currenciesData);
          setSelectedCurrency(savedCurrency);
        }
      }
    }
  };

  const handleCountryChange = async (countryName: string) => {
    setSelectedCountry(countryName);
    setSelectedPaymentMethod('');
    setSelectedCurrency('');
    setCurrencies([]);

    if (!countryName) {
      setPaymentMethods([]);
      return;
    }

    const country = countries.find((c) => c.nombre === countryName);
    if (!country) return;

    try {
      setLoadingPayments(true);
      const methods = await fetchPaymentMethods(country.nombre, country.nombre_continente);
      setPaymentMethods(methods);
    } catch (err) {
      setError('Error al cargar los métodos de pago. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handlePaymentMethodChange = async (paymentMethod: string) => {
    setSelectedPaymentMethod(paymentMethod);
    setSelectedCurrency('');

    if (!paymentMethod) {
      setCurrencies([]);
      return;
    }

    try {
      setLoadingCurrencies(true);
      const currencyData = await fetchCurrencies(paymentMethod);
      setCurrencies(currencyData);
    } catch (err) {
      setError('Error al cargar las monedas. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoadingCurrencies(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedCountry || !selectedPaymentMethod || !selectedCurrency) return;

    const sanitizedCountry = selectedCountry.replace(/[<>\"'&]/g, '');
    const sanitizedPayment = selectedPaymentMethod.replace(/[<>\"'&]/g, '');
    const sanitizedCurrency = selectedCurrency.replace(/[<>\"'&]/g, '');

    setCookie('selected_country', sanitizedCountry, 30);
    setCookie('selected_payment_method', sanitizedPayment, 30);
    setCookie('selected_currency', sanitizedCurrency, 30);

    window.dispatchEvent(new Event('cookiesUpdated'));

    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  const isConfirmDisabled = !selectedCountry || !selectedPaymentMethod || !selectedCurrency;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
        {allowClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        <h2 className="text-2xl font-bold text-gray-800 mb-2">Bienvenido a RMoney</h2>
        <p className="text-gray-600 mb-6">
          Para brindarte una mejor experiencia, selecciona tu país y método de pago preferido.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
              País
            </label>
            {loading ? (
              <div className="border border-gray-300 rounded-lg px-4 py-3 text-gray-400">
                Cargando países...
              </div>
            ) : (
              <select
                id="country"
                value={selectedCountry}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#00B871] focus:border-transparent transition-all"
              >
                <option value="">Selecciona un país</option>
                {countries.map((country) => (
                  <option key={country.nombre} value={country.nombre}>
                    {country.nombre}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label htmlFor="payment-method" className="block text-sm font-medium text-gray-700 mb-2">
              Método de Pago
            </label>
            {loadingPayments ? (
              <div className="border border-gray-300 rounded-lg px-4 py-3 text-gray-400">
                Cargando métodos de pago...
              </div>
            ) : (
              <select
                id="payment-method"
                value={selectedPaymentMethod}
                onChange={(e) => handlePaymentMethodChange(e.target.value)}
                disabled={!selectedCountry || paymentMethods.length === 0}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#00B871] focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Selecciona un método de pago</option>
                {paymentMethods.map((method) => (
                  <option key={method.name} value={method.name}>
                    {method.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
              Moneda
            </label>
            {loadingCurrencies ? (
              <div className="border border-gray-300 rounded-lg px-4 py-3 text-gray-400">
                Cargando monedas...
              </div>
            ) : (
              <select
                id="currency"
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                disabled={!selectedPaymentMethod || currencies.length === 0}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#00B871] focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Selecciona una moneda</option>
                {currencies.map((currency) => (
                  <option key={currency.moneda_nombre} value={currency.moneda_nombre}>
                    {currency.moneda_nombre}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <button
          onClick={handleConfirm}
          disabled={isConfirmDisabled}
          className={`w-full mt-6 px-6 py-3 rounded-lg font-medium transition-all ${
            isConfirmDisabled
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-[#00B871] text-white hover:bg-green-700 shadow-md'
          }`}
        >
          Confirmar
        </button>
      </div>
    </div>
  );
};

export default CountryPaymentModal;
