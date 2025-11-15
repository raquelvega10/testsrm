import { supabase } from './supabase';

export interface Testimonio {
  id_: number;
  nombre_cliente: string;
  pais: string | null;
  imagen: string | null;
  comentario: string;
  valoracion: number | null;
  visible: boolean;
  created_at: string;
  updated_at: string;
}

export const getAllTestimonios = async (): Promise<Testimonio[]> => {
  try {
    const { data, error } = await supabase
      .from('testimonios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching testimonios:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching testimonios:', error);
    return [];
  }
};

export const getVisibleTestimonios = async (): Promise<Testimonio[]> => {
  try {
    const { data, error } = await supabase
      .from('testimonios')
      .select('*')
      .eq('visible', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching visible testimonios:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching visible testimonios:', error);
    return [];
  }
};

export const createTestimonio = async (testimonio: Omit<Testimonio, 'id_' | 'created_at' | 'updated_at'>): Promise<Testimonio | null> => {
  try {
    const { data, error } = await supabase
      .from('testimonios')
      .insert([testimonio])
      .select()
      .single();

    if (error) {
      console.error('Error creating testimonio:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating testimonio:', error);
    return null;
  }
};

export const updateTestimonio = async (id: number, testimonio: Partial<Omit<Testimonio, 'id_' | 'created_at' | 'updated_at'>>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('testimonios')
      .update({
        ...testimonio,
        updated_at: new Date().toISOString()
      })
      .eq('id_', id);

    if (error) {
      console.error('Error updating testimonio:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating testimonio:', error);
    return false;
  }
};

export const deleteTestimonio = async (id: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('testimonios')
      .delete()
      .eq('id_', id);

    if (error) {
      console.error('Error deleting testimonio:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting testimonio:', error);
    return false;
  }
};
