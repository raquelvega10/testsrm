import { supabase } from './supabase';

export interface RoleMenu {
  id_role: number;
  role: string;
  estadisticas: boolean;
  captacion: boolean;
  clientes: boolean;
  servicios: boolean;
  gestion: boolean;
  finanzas: boolean;
  distribucion: boolean;
  comunicacion: boolean;
  web_control: boolean;
  perfil: boolean;
  configuracion: boolean;
  created_at: string;
}

export const getRoleMenuByRole = async (roleName: string): Promise<RoleMenu | null> => {
  try {
    console.log('🔍 Fetching role menu for role:', roleName);

    const { data, error } = await supabase
      .from('role_menu')
      .select('*')
      .eq('role', roleName)
      .maybeSingle();

    console.log('📊 Role menu query result:', { data, error });

    if (error) {
      console.error('Error fetching role menu:', error);
      return null;
    }

    if (!data) {
      console.log('⚠️ No role menu found for role:', roleName);
      return null;
    }

    console.log('✅ Role menu found:', data);
    return data;
  } catch (error) {
    console.error('Error fetching role menu:', error);
    return null;
  }
};

// Map menu IDs to role_menu field names
// Only main menu items should be mapped, not their submenus
export const menuToRoleMenuField: { [key: string]: keyof RoleMenu } = {
  'estadisticas': 'estadisticas',
  'captacion': 'captacion',
  'clientes': 'clientes',
  'servicios': 'servicios',
  'gestion': 'gestion',
  'finanzas': 'finanzas',
  'distribucion': 'distribucion',
  'comunicacion': 'comunicacion',
  'web_control': 'web_control',
  'perfil': 'perfil',
  'configuracion': 'configuracion'
};