import { supabase } from './supabase';

export interface SiteSettingsGeneral {
  id: number;
  email: string | null;
  phone: string | null;
  address: string | null;
  horario: string | null;
  updated_at: string;
}

export interface SiteSettingsCountry {
  id: number;
  nombre_pais: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  horario: string | null;
  updated_at: string;
}

export interface RedesSociales {
  id: number;
  whatsapp: string | null;
  whatsapp_group: string | null;
  facebook: string | null;
  instagram: string | null;
  x: string | null;
  updated_at: string;
}

export const getSiteSettingsGeneral = async (): Promise<SiteSettingsGeneral | null> => {
  try {
    const { data, error } = await supabase
      .from('site_settings_general')
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Error fetching site settings general:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching site settings general:', error);
    return null;
  }
};

export const updateSiteSettingsGeneral = async (settings: Partial<SiteSettingsGeneral>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('site_settings_general')
      .update({
        ...settings,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1);

    if (error) {
      console.error('Error updating site settings general:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating site settings general:', error);
    return false;
  }
};

export const getAllSiteSettingsCountry = async (): Promise<SiteSettingsCountry[]> => {
  try {
    const { data, error } = await supabase
      .from('site_settings_country')
      .select('*')
      .order('nombre_pais');

    if (error) {
      console.error('Error fetching site settings country:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching site settings country:', error);
    return [];
  }
};

export const createSiteSettingsCountry = async (settings: Omit<SiteSettingsCountry, 'id' | 'updated_at'>): Promise<SiteSettingsCountry | null> => {
  try {
    const { data, error } = await supabase
      .from('site_settings_country')
      .insert([settings])
      .select()
      .single();

    if (error) {
      console.error('Error creating site settings country:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating site settings country:', error);
    return null;
  }
};

export const updateSiteSettingsCountry = async (id: number, settings: Partial<Omit<SiteSettingsCountry, 'id' | 'updated_at'>>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('site_settings_country')
      .update({
        ...settings,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating site settings country:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating site settings country:', error);
    return false;
  }
};

export const deleteSiteSettingsCountry = async (id: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('site_settings_country')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting site settings country:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting site settings country:', error);
    return false;
  }
};

export const getRedesSociales = async (): Promise<RedesSociales | null> => {
  try {
    const { data, error } = await supabase
      .from('redes_sociales')
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Error fetching redes sociales:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching redes sociales:', error);
    return null;
  }
};

export const updateRedesSociales = async (redes: Partial<RedesSociales>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('redes_sociales')
      .update({
        ...redes,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1);

    if (error) {
      console.error('Error updating redes sociales:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating redes sociales:', error);
    return false;
  }
};
