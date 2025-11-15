import { supabase } from './supabase';

export interface WebControl {
  id: number;
  state_control: string;
  created_at: string;
  updated_at: string;
}

export interface TypeStateControl {
  id: number;
  nombre: string;
  created_at: string;
  updated_at: string;
}

export const getWebControl = async (): Promise<WebControl | null> => {
  try {
    const { data, error } = await supabase
      .from('web_control')
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Error fetching web control:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching web control:', error);
    return null;
  }
};

export const getTypeStateControls = async (): Promise<TypeStateControl[]> => {
  try {
    const { data, error } = await supabase
      .from('type_state_control')
      .select('*')
      .order('id');

    if (error) {
      console.error('Error fetching type state controls:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching type state controls:', error);
    return [];
  }
};

export const updateWebControl = async (stateControl: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('web_control')
      .update({
        state_control: stateControl,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1);

    if (error) {
      console.error('Error updating web control:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating web control:', error);
    return false;
  }
};
