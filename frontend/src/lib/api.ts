import { useAuthStore } from '../stores/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  statusCode: number;
  errors?: Record<string, string[]>;

  constructor(message: string, statusCode: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
}

async function request<T>(
  endpoint: string,
  { skipAuth = false, ...customConfig }: RequestOptions = {}
): Promise<T> {
  const token = skipAuth ? null : useAuthStore.getState().token;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...customConfig.headers,
  };

  const config: RequestInit = {
    ...customConfig,
    headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(data.message || 'An error occurred', response.status, data.errors);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle network errors or other exceptions
    throw new ApiError('Network error', 0);
  }
}

export const api = {
  get: <T>(endpoint: string, customConfig: RequestOptions = {}) =>
    request<T>(endpoint, { method: 'GET', ...customConfig }),

  post: <T>(endpoint: string, data: any, customConfig: RequestOptions = {}) =>
    request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...customConfig,
    }),

  put: <T>(endpoint: string, data: any, customConfig: RequestOptions = {}) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...customConfig,
    }),

  delete: <T>(endpoint: string, customConfig: RequestOptions = {}) =>
    request<T>(endpoint, { method: 'DELETE', ...customConfig }),
};
