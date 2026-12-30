import { Platform } from 'react-native';

export const API_BASE_URL =
  (process.env.EXPO_PUBLIC_API_URL || 'https://xpdcargo.id/login').replace(/\/+$/, '');

const TOKEN_KEY = 'xpdc_mitra_auth_token';
let cachedToken: string | null | undefined;

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type ApiRequestOptions = RequestInit & {
  authenticated?: boolean;
};

export async function getAuthToken(): Promise<string | null> {
  if (cachedToken !== undefined) return cachedToken;

  try {
    if (Platform.OS === 'web') {
      cachedToken = typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
    } else {
      // Native session is kept in memory until a secure storage module is installed.
      cachedToken = null;
    }
  } catch {
    cachedToken = null;
  }

  return cachedToken;
}

export async function setAuthToken(token: string): Promise<void> {
  cachedToken = token;
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') localStorage.setItem(TOKEN_KEY, token);
  }
}

export async function clearAuthToken(): Promise<void> {
  cachedToken = null;
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('authToken');
        localStorage.removeItem('isLogin');
        localStorage.removeItem('vendorName');
      }
      return;
    }
  } catch {
    // Token is already cleared from memory; storage cleanup is best-effort.
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { authenticated = true, headers: requestHeaders, ...requestOptions } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(requestHeaders as Record<string, string> | undefined),
  };

  if (requestOptions.body && !(requestOptions.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  if (authenticated) {
    const token = await getAuthToken();
    if (!token) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/${path.replace(/^\/+/, '')}`, {
    ...requestOptions,
    headers,
  });

  let envelope: ApiEnvelope<T> | undefined;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    envelope = undefined;
  }

  if (response.status === 401 && authenticated) await clearAuthToken();
  if (!response.ok || envelope?.success === false) {
    throw new Error(envelope?.message || `Permintaan gagal (${response.status}).`);
  }

  return (envelope?.data ?? envelope) as T;
}

export function saveVendorDisplayName(name: string): void {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    localStorage.setItem('vendorName', name);
  }
}

