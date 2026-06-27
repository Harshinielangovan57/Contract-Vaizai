const TOKEN_KEY = 'legalintel_token';
const USER_KEY = 'legalintel_user';

export const setToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

export const isLoggedIn = (): boolean => {
  return !!getToken();
};

export const setUser = (user: object) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const getUser = (): { id: string; name: string; email: string; role: string } | null => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) return JSON.parse(raw);
  }
  return null;
};

export const logout = () => {
  removeToken();
  window.location.href = '/login';
};
