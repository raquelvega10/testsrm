import { supabase } from './supabase';
import { getCookie } from './cookies';

export interface SocialMediaSettings {
  whatsapp: string | null;
  whatsapp_group: string | null;
  facebook: string | null;
  instagram: string | null;
  x: string | null;
  telegram: string | null;
  tiktok: string | null;
  youtube: string | null;
}

export interface ContactSettings {
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  horario: string | null;
}

const normalizeSocialMediaName = (nombre: string): string => {
  const normalized = nombre.toLowerCase().trim();
  const mapping: { [key: string]: string } = {
    'whatsapp': 'whatsapp',
    'whatsapp group': 'whatsapp_group',
    'whatsapp_group': 'whatsapp_group',
    'facebook': 'facebook',
    'instagram': 'instagram',
    'x': 'x',
    'twitter': 'x',
    'telegram': 'telegram',
    'tiktok': 'tiktok',
    'youtube': 'youtube'
  };
  return mapping[normalized] || normalized;
};

const normalizeContactName = (nombre: string): string => {
  const normalized = nombre.toLowerCase().trim();
  const mapping: { [key: string]: string } = {
    'telefono': 'telefono',
    'teléfono': 'telefono',
    'phone': 'telefono',
    'email': 'email',
    'correo': 'email',
    'direccion': 'direccion',
    'dirección': 'direccion',
    'address': 'direccion',
    'horario': 'horario',
    'schedule': 'horario'
  };
  return mapping[normalized] || normalized;
};

export const loadSocialMediaSettings = async (): Promise<SocialMediaSettings> => {
  try {
    const selectedCountry = getCookie('selected_country');

    const settings: SocialMediaSettings = {
      whatsapp: null,
      whatsapp_group: null,
      facebook: null,
      instagram: null,
      x: null,
      telegram: null,
      tiktok: null,
      youtube: null
    };

    if (selectedCountry) {
      const { data: countryData, error: countryError } = await supabase
        .from('redes_sociales_pais_publica')
        .select('nombre, link')
        .eq('Pais', selectedCountry);

      if (!countryError && countryData) {
        countryData.forEach(row => {
          if (row.nombre && row.link) {
            const key = normalizeSocialMediaName(row.nombre) as keyof SocialMediaSettings;
            if (key in settings) {
              settings[key] = row.link;
            }
          }
        });
      }
    }

    const { data: generalData, error: generalError } = await supabase
      .from('redes_sociales_generales_publica')
      .select('nombre, link');

    if (!generalError && generalData) {
      generalData.forEach(row => {
        if (row.nombre && row.link) {
          const key = normalizeSocialMediaName(row.nombre) as keyof SocialMediaSettings;
          if (key in settings && settings[key] === null) {
            settings[key] = row.link;
          }
        }
      });
    }

    return settings;
  } catch (error) {
    console.error('Error loading social media settings:', error);
    return {
      whatsapp: null,
      whatsapp_group: null,
      facebook: null,
      instagram: null,
      x: null,
      telegram: null,
      tiktok: null,
      youtube: null
    };
  }
};

export const loadContactSettings = async (): Promise<ContactSettings> => {
  try {
    const selectedCountry = getCookie('selected_country');

    const settings: ContactSettings = {
      telefono: null,
      email: null,
      direccion: null,
      horario: null
    };

    if (selectedCountry) {
      const { data: countryData, error: countryError } = await supabase
        .from('site_settings_country_publica')
        .select('nombre, valor')
        .eq('pais', selectedCountry);

      if (!countryError && countryData) {
        countryData.forEach(row => {
          if (row.nombre && row.valor) {
            const key = normalizeContactName(row.nombre) as keyof ContactSettings;
            if (key in settings) {
              settings[key] = row.valor;
            }
          }
        });
      }
    }

    const { data: generalData, error: generalError } = await supabase
      .from('site_settings_general_publica')
      .select('nombre, valor');

    if (!generalError && generalData) {
      generalData.forEach(row => {
        if (row.nombre && row.valor) {
          const key = normalizeContactName(row.nombre) as keyof ContactSettings;
          if (key in settings && settings[key] === null) {
            settings[key] = row.valor;
          }
        }
      });
    }

    return settings;
  } catch (error) {
    console.error('Error loading contact settings:', error);
    return {
      telefono: null,
      email: null,
      direccion: null,
      horario: null
    };
  }
};
