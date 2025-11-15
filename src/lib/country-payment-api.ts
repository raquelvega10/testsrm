import { supabase } from './supabase';

export interface Country {
  nombre: string;
  nombre_continente: string;
  visble_vm?: boolean;
}

export interface PaymentMethod {
  name: string;
  source: 'internacional' | 'nacional' | 'continental';
}

export interface Currency {
  moneda_nombre: string;
}

export interface PaymentMethodLogo {
  logo: string;
}

export const fetchCountries = async (): Promise<Country[]> => {
  const { data, error } = await supabase
    .from('pais_publica')
    .select('nombre, nombre_continente, visble_vm')
    .eq('visble_vm', true)
    .order('nombre');

  if (error) {
    console.error('Error fetching countries:', error);
    throw new Error('Failed to fetch countries');
  }

  const countries = data || [];

  countries.push({
    nombre: 'Otros Países',
    nombre_continente: '',
    visble_vm: true
  });

  return countries;
};

export const fetchPaymentMethods = async (
  country: string,
  continent: string
): Promise<PaymentMethod[]> => {
  const paymentMethods: PaymentMethod[] = [];

  const [internacional, nacional, continental] = await Promise.all([
    supabase
      .from('metodos_pago_internacionales_publica')
      .select('name'),
    supabase
      .from('metodos_pago_nacionales_publica')
      .select('name')
      .eq('nombre_pais', country),
    supabase
      .from('metodos_pago_continentales_publica')
      .select('name')
      .eq('nombre_continente', continent),
  ]);

  if (internacional.data) {
    paymentMethods.push(
      ...internacional.data.map((pm) => ({
        name: pm.name,
        source: 'internacional' as const,
      }))
    );
  }

  if (nacional.data) {
    paymentMethods.push(
      ...nacional.data.map((pm) => ({
        name: pm.name,
        source: 'nacional' as const,
      }))
    );
  }

  if (continental.data) {
    paymentMethods.push(
      ...continental.data.map((pm) => ({
        name: pm.name,
        source: 'continental' as const,
      }))
    );
  }

  const uniqueMethods = Array.from(
    new Map(paymentMethods.map((pm) => [pm.name, pm])).values()
  );

  return uniqueMethods;
};

export const fetchCurrencies = async (
  paymentMethod: string
): Promise<Currency[]> => {
  const { data, error } = await supabase
    .from('metodos_pago_monedas_publica')
    .select('moneda_nombre')
    .eq('metodo_pago', paymentMethod);

  if (error) {
    console.error('Error fetching currencies:', error);
    throw new Error('Failed to fetch currencies');
  }

  const uniqueCurrencies = Array.from(
    new Set(data?.map((c) => c.moneda_nombre) || [])
  ).map((moneda_nombre) => ({ moneda_nombre }));

  return uniqueCurrencies;
};

export const fetchPaymentMethodLogo = async (
  paymentMethodName: string
): Promise<string | null> => {
  const { data, error } = await supabase
    .from('metodos_pago_publica')
    .select('logo')
    .eq('nombre', paymentMethodName)
    .maybeSingle();

  if (error) {
    console.error('Error fetching payment method logo:', error);
    return null;
  }

  return data?.logo || null;
};
