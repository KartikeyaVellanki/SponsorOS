import { DemoRole } from '@/hooks/useDemoMode';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/graphql';

const roleToEmail: Record<DemoRole, string> = {
  brand: 'brand@sponsoros.dev',
  seller: 'seller@sponsoros.dev',
  admin: 'admin@sponsoros.dev',
};

export const fetchGraphQL = async <TData, TVariables = Record<string, unknown>>(
  query: string,
  variables?: TVariables,
  demo?: { enabled: boolean; role: DemoRole },
): Promise<TData> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (demo?.enabled) {
    headers['x-demo-user'] = roleToEmail[demo.role];
  } else {
    const token = localStorage.getItem('sponsoros-auth-token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new Error('API request failed');
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message || 'API error');
  }
  return json.data;
};
