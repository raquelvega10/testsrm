import { supabase } from './supabase';

export interface FAQ {
  id: number;
  pregunta: string;
  respuesta: string;
  orden: number;
  visible: boolean;
  created_at: string;
  updated_at: string;
}

export const getAllFAQs = async (): Promise<FAQ[]> => {
  try {
    const { data, error } = await supabase
      .from('faq')
      .select('*')
      .order('orden');

    if (error) {
      console.error('Error fetching FAQs:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    return [];
  }
};

export const getVisibleFAQs = async (): Promise<FAQ[]> => {
  try {
    const { data, error } = await supabase
      .from('faq_publica')
      .select('*')
      .order('orden');

    if (error) {
      console.error('Error fetching visible FAQs:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching visible FAQs:', error);
    return [];
  }
};

export const createFAQ = async (faq: Omit<FAQ, 'id' | 'created_at' | 'updated_at'>): Promise<FAQ | null> => {
  try {
    const { data, error } = await supabase
      .from('faq')
      .insert([faq])
      .select()
      .single();

    if (error) {
      console.error('Error creating FAQ:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return null;
  }
};

export const updateFAQ = async (id: number, faq: Partial<Omit<FAQ, 'id' | 'created_at' | 'updated_at'>>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('faq')
      .update({
        ...faq,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating FAQ:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating FAQ:', error);
    return false;
  }
};

export const deleteFAQ = async (id: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('faq')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting FAQ:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    return false;
  }
};
