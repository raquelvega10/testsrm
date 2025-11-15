export const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift() || null;
    return cookieValue ? decodeURIComponent(cookieValue) : null;
  }
  return null;
};

export const setCookie = (
  name: string,
  value: string,
  days: number = 30
): void => {
  const maxAge = days * 24 * 60 * 60;
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = `expires=${date.toUTCString()}`;
  const sameSite = 'SameSite=Strict';

  const isProduction = import.meta.env.PROD;
  const isHttps = window.location.protocol === 'https:';
  const secure = (isProduction || isHttps) ? 'Secure' : '';

  const encodedValue = encodeURIComponent(value);
  const cookieString = `${name}=${encodedValue}; max-age=${maxAge}; ${expires}; path=/; ${sameSite}${secure ? `; ${secure}` : ''}`;
  document.cookie = cookieString;
};

export const deleteCookie = (name: string): void => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`;
};
