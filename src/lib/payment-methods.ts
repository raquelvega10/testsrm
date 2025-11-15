import { supabase } from './supabase';

export interface PaymentMethod {
  id_metodo: number;
  nombre: string;
  activo: boolean;
  created_at: string;
}

export interface PaymentMethodWithLimit {
  metodo_pago: string;
  moneda_nombre: string;
  limite_minimo: number;
}

export const getAllPaymentMethods = async (): Promise<PaymentMethod[]> => {
  try {
    const { data, error } = await supabase
      .from('metodos_pago_publica')
      .select('*')
      .eq('activo', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error fetching payment methods:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return [];
  }
};

export const getPaymentMethodMinimum = async (paymentMethod: string, currency: string): Promise<number> => {
  try {
    const { data, error } = await supabase
      .from('metodos_pago_monedas_publica')
      .select('limite_minimo')
      .eq('metodo_pago', paymentMethod)
      .eq('moneda_nombre', currency)
      .maybeSingle();

    if (error) {
      console.error('Error fetching payment method minimum:', error);
      return 0;
    }

    return data?.limite_minimo || 0;
  } catch (error) {
    console.error('Error fetching payment method minimum:', error);
    return 0;
  }
};