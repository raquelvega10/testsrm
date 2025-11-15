import { supabase } from './supabase';
import bcrypt from 'bcryptjs';

export interface Client {
  id: string;
  fullname: string;
  email: string;
  contacto: string;
  username: string;
  auth_id: string;
  created_at: string;
}


export const registerClient = async (clientData: {
  fullname: string;
  email: string;
  contacto: string;
  username: string;
  password: string;
}): Promise<Client | null> => {
  try {
    // 1. Create user in Supabase Auth
    // Supabase Auth automatically sends the verification email
    // If there's any issue (including email delivery), this will fail
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: clientData.email,
      password: clientData.password,
      options: {
        emailRedirectTo: `${window.location.origin}/verificar_email`,
      }
    });

    // If auth signup fails (including email delivery issues), stop here
    if (authError) {
      console.error('Error during signup (auth or email):', authError);
      throw new Error(authError.message || 'Error al crear la cuenta. Por favor verifica tu correo electrónico e intenta nuevamente.');
    }

    if (!authData.user) {
      throw new Error('No se pudo crear el usuario. Por favor intenta nuevamente.');
    }

    const userId = authData.user.id;

    // 2. Create entry in public.users table with role 'cliente'
    const { error: usersError } = await supabase
      .from('users')
      .insert([
        {
          auth_id: userId,
          username: clientData.username,
          fullname: clientData.fullname,
          role: 'cliente'
        }
      ]);

    if (usersError) {
      console.error('Error creating user in public.users:', usersError);
      throw new Error('Error al crear el perfil de usuario. Por favor contacta al soporte.');
    }

    // 3. Create entry in clientes table with auth_id
    const { data, error } = await supabase
      .from('clientes')
      .insert([
        {
          auth_id: userId,
          fullname: clientData.fullname,
          email: clientData.email,
          contacto: clientData.contacto,
          username: clientData.username
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating client record:', error);
      // Try to cleanup the users table entry
      await supabase.from('users').delete().eq('auth_id', userId);
      throw new Error('Error al completar el registro. Por favor intenta nuevamente.');
    }

    return data;
  } catch (error) {
    console.error('Error registering client:', error);
    // Re-throw the error so the UI can display it
    throw error;
  }
};

export const authenticateClient = async (username: string, password: string): Promise<Client | null> => {
  try {
    // First, get the email from username
    const { data: clientData, error: clientError } = await supabase
      .from('clientes')
      .select('email, auth_id')
      .eq('username', username)
      .maybeSingle();

    if (clientError || !clientData) {
      console.error('Client not found:', clientError);
      return null;
    }

    // Use Supabase Auth to sign in with email
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: clientData.email,
      password: password,
    });

    if (authError || !authData.user) {
      console.error('Authentication error:', authError);
      return null;
    }

    // Check if email is confirmed in auth
    if (!authData.user.email_confirmed_at) {
      throw new Error('EMAIL_NOT_VERIFIED');
    }

    // Get full client data
    const { data: fullClientData, error: fullClientError } = await supabase
      .from('clientes')
      .select('*')
      .eq('auth_id', authData.user.id)
      .single();

    if (fullClientError || !fullClientData) {
      console.error('Error fetching full client data:', fullClientError);
      return null;
    }

    return fullClientData;
  } catch (error) {
    console.error('Error authenticating client:', error);
    if (error instanceof Error && error.message === 'EMAIL_NOT_VERIFIED') {
      throw error;
    }
    return null;
  }
};

export const verifyEmail = async (token: string): Promise<boolean> => {
  // Email verification is now handled by Supabase Auth
  // This function is kept for backward compatibility but delegates to auth
  console.log('Email verification is handled by Supabase Auth automatically');
  return true;
};

export const resendVerificationEmail = async (email: string): Promise<boolean> => {
  try {
    console.log('📧 Resending verification email to:', email);

    // Use Supabase Auth to resend confirmation email
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) {
      console.error('Error resending verification email:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error resending verification email:', error);
    return false;
  }
};