import { supabase } from './supabase';

export interface HorarioTrabajo {
  id: number;
  tipo_horario: string;
  desde: string;
  hasta: string | null;
  apertura: string | null;
  cierre: string | null;
  created_at: string;
}

export const getHorariosTrabajo = async (): Promise<HorarioTrabajo[]> => {
  try {
    const { data, error } = await supabase
      .from('horarios_trabajo')
      .select('*')
      .order('id');

    if (error) {
      console.error('Error fetching horarios trabajo:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching horarios trabajo:', error);
    return [];
  }
};

export const createHorarioTrabajo = async (horario: Omit<HorarioTrabajo, 'id' | 'created_at'>): Promise<HorarioTrabajo | null> => {
  try {
    const { data, error } = await supabase
      .from('horarios_trabajo')
      .insert([horario])
      .select()
      .single();

    if (error) {
      console.error('Error creating horario trabajo:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating horario trabajo:', error);
    return null;
  }
};

export const updateHorarioTrabajo = async (id: number, horario: Partial<Omit<HorarioTrabajo, 'id' | 'created_at'>>): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('horarios_trabajo')
      .update(horario)
      .eq('id', id);

    if (error) {
      console.error('Error updating horario trabajo:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating horario trabajo:', error);
    return false;
  }
};

export const deleteHorarioTrabajo = async (id: number): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('horarios_trabajo')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting horario trabajo:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting horario trabajo:', error);
    return false;
  }
};
