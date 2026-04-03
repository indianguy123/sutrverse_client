const API_BASE = import.meta.env.VITE_API_URL || '/api';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...options.headers,
      },
    });

    const json = await res.json();
    
    if (!res.ok) {
      return { data: null, error: json.error || `Request failed (${res.status})` };
    }

    return json as ApiResponse<T>;
  } catch (err) {
    return { data: null, error: 'Network error — please try again' };
  }
}

// SWR fetcher
export const fetcher = async <T>(url: string): Promise<T> => {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });
  
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || `Request failed (${res.status})`);
  }

  const json = await res.json();
  return json.data;
};
