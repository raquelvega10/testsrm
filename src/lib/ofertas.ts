import { supabase } from './supabase';

export interface Oferta {
  id: number;
  nombre: string;
  moneda: string;
  precio: string;
  descripcion: string;
  orden: number;
  updated_at: string;
}

export interface TasaDeCambio {
  id_tasa: number;
  moneda_nombre: string;
  metodo: string;
  tipo_calculo: string;
  calculo: string;
  oferta_de_cambio: number;
}

export interface OfertaConCalculos extends Oferta {
  efectivo_cup: number;
  efectivo_usd: number;
  transferencia_cup: number;
  transferencia_usd_tc: number;
  transferencia_mlc: number;
}

export const fetchOfertasByMoneda = async (moneda: string): Promise<Oferta[]> => {
  try {
    console.log('🔍 Fetching ofertas for currency:', moneda);
    const { data, error } = await supabase
      .from('ofertas_publica')
      .select('*')
      .eq('moneda', moneda)
      .order('orden', { ascending: true });

    if (error) {
      console.error('❌ Error fetching ofertas:', error);
      throw error;
    }

    console.log('✅ Fetched ofertas:', data);
    return data || [];
  } catch (error) {
    console.error('❌ Error in fetchOfertasByMoneda:', error);
    return [];
  }
};

export const fetchTasasDeCambioByMoneda = async (moneda: string): Promise<TasaDeCambio[]> => {
  try {
    const { data, error } = await supabase
      .from('tasas_de_cambio_publica')
      .select('id_tasa, moneda_nombre, metodo, tipo_calculo, calculo, oferta_de_cambio')
      .eq('moneda_nombre', moneda);

    if (error) {
      console.error('Error fetching tasas de cambio:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error in fetchTasasDeCambioByMoneda:', error);
    return [];
  }
};

const evaluarCondicion = (precio: number, condicion: string): boolean => {
  const x = precio;

  const cleanCondicion = condicion
    .replace(/\s+/g, '')
    .replace(/x/gi, '')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=');

  const rangeMatch = cleanCondicion.match(/(\d+(?:\.\d+)?)(<=?|>=?)(<|<=?)(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const min = parseFloat(rangeMatch[1]);
    const max = parseFloat(rangeMatch[4]);
    return x >= min && x < max;
  }

  const greaterMatch = cleanCondicion.match(/^(>=?|<=?)(\d+(?:\.\d+)?)$/);
  if (greaterMatch && (greaterMatch[1] === '>=' || greaterMatch[1] === '<=')) {
    const min = parseFloat(greaterMatch[2]);
    return x >= min;
  }

  const lessMatch = cleanCondicion.match(/^<?(\d+(?:\.\d+)?)$/);
  if (lessMatch) {
    const max = parseFloat(lessMatch[1]);
    return x < max;
  }

  return false;
};

export const calcularOfertasConTasas = (ofertas: Oferta[], tasas: TasaDeCambio[]): OfertaConCalculos[] => {
  return ofertas.map(oferta => {
    const precio = parseFloat(oferta.precio);

    const getTasa = (metodo: string): number => {
      const tasasDelMetodo = tasas.filter(t => t.metodo === metodo);

      if (tasasDelMetodo.length === 0) return 0;

      const tasaSimple = tasasDelMetodo.find(t => t.tipo_calculo === 'simple');
      if (tasaSimple) {
        return tasaSimple.oferta_de_cambio;
      }

      const tasasConCondicion = tasasDelMetodo.filter(t => t.tipo_calculo === 'condicion');
      for (const tasa of tasasConCondicion) {
        if (evaluarCondicion(precio, tasa.calculo)) {
          return tasa.oferta_de_cambio;
        }
      }

      return 0;
    };

    return {
      ...oferta,
      efectivo_cup: Math.round(precio * getTasa('efectivo_cup')),
      efectivo_usd: Math.round(precio * getTasa('efectivo_usd') * 100) / 100,
      transferencia_cup: Math.round(precio * getTasa('transferencia_cup')),
      transferencia_usd_tc: Math.round(precio * getTasa('transferencia_usd_tc') * 100) / 100,
      transferencia_mlc: Math.round(precio * getTasa('transferencia_mlc') * 100) / 100
    };
  });
};
