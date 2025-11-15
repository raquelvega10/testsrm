import { supabase } from './supabase';

export interface User {
  id: string;
  email: string;
  fullname: string;
  role: string;
  created_at: string;
}

export const authenticateUser = async (email: string, password: string): Promise<User | null> => {
  try {
    // Use Supabase Auth to sign in
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      console.error('Authentication error:', authError);
      return null;
    }

    // Get user data from users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', authData.user.id)
      .maybeSingle();

    if (userError) {
      console.error('Error fetching user data:', userError);
      return null;
    }

    if (!userData) {
      console.error('No user found in users table');
      await supabase.auth.signOut();
      return null;
    }

    // Restrict login to admin, operador, and consultor roles only
    const allowedRoles = ['admin', 'operador', 'consultor'];
    if (!allowedRoles.includes(userData.role)) {
      console.error('User role not allowed for admin panel:', userData.role);
      await supabase.auth.signOut();
      return null;
    }

    return {
      id: authData.user.id,
      email: authData.user.email || '',
      fullname: userData.fullname,
      role: userData.role,
      created_at: authData.user.created_at,
    };
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
};

export const createUser = async (userData: {
  email: string;
  fullname: string;
  password: string;
  role: string;
}): Promise<User | null> => {
  try {
    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      console.error('Error creating auth user:', authError);
      return null;
    }

    // Store in public.users table
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .insert([
        {
          auth_id: authData.user.id,
          username: userData.email.split('@')[0], // Use email prefix as username
          fullname: userData.fullname,
          role: userData.role
        }
      ])
      .select()
      .single();

    if (usersError) {
      console.error('Error creating user in public.users:', usersError);
      // Clean up auth user if users creation fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      return null;
    }

    return {
      id: authData.user.id,
      email: authData.user.email || '',
      fullname: usersData.fullname,
      role: usersData.role,
      created_at: authData.user.created_at,
    };
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
};

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      return [];
    }

    // Map to User interface
    return (data || []).map(user => ({
      id: user.auth_id,
      email: user.username, // We store username which is email prefix, but we'll fetch email from auth if needed
      fullname: user.fullname,
      role: user.role,
      created_at: user.created_at,
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};

export const updateUser = async (id: string, userData: {
  email?: string;
  fullname?: string;
  password?: string;
  role?: string;
}): Promise<User | null> => {
  try {
    // Update auth user if email or password changed
    if (userData.email || userData.password) {
      const updateAuthData: any = {};
      if (userData.email) updateAuthData.email = userData.email;
      if (userData.password) updateAuthData.password = userData.password;

      const { error: authError } = await supabase.auth.admin.updateUserById(id, updateAuthData);

      if (authError) {
        console.error('Error updating auth user:', authError);
        return null;
      }
    }

    // Update public.users table
    const updateUsersData: any = {};
    if (userData.fullname) updateUsersData.fullname = userData.fullname;
    if (userData.role) updateUsersData.role = userData.role;
    if (userData.email) updateUsersData.username = userData.email.split('@')[0];

    if (Object.keys(updateUsersData).length > 0) {
      const { data, error: usersError } = await supabase
        .from('users')
        .update(updateUsersData)
        .eq('auth_id', id)
        .select()
        .single();

      if (usersError) {
        console.error('Error updating public.users:', usersError);
        return null;
      }

      return {
        id: id,
        email: userData.email || '',
        fullname: data.fullname,
        role: data.role,
        created_at: data.created_at,
      };
    }

    return null;
  } catch (error) {
    console.error('Error updating user:', error);
    return null;
  }
};

export const deleteUser = async (id: string): Promise<boolean> => {
  try {
    // First delete from public.users table
    const { error: usersError } = await supabase
      .from('users')
      .delete()
      .eq('auth_id', id);

    if (usersError) {
      console.error('Error deleting from public.users:', usersError);
      // Don't fail the operation if this delete fails, just log it
    }

    // Delete from auth.users (cascade will delete from user_roles)
    const { error } = await supabase.auth.admin.deleteUser(id);

    if (error) {
      console.error('Error deleting user:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    return false;
  }
};

export const logout = async (): Promise<void> => {
  await supabase.auth.signOut();
};