import { useEffect, useState } from 'react';

export type DemoRole = 'brand' | 'seller' | 'admin';

const isDemoRole = (value: unknown): value is DemoRole =>
  value === 'brand' || value === 'seller' || value === 'admin';

export const useDemoMode = () => {
  const [enabled, setEnabled] = useState(false);
  const [role, setRole] = useState<DemoRole>('brand');

  useEffect(() => {
    const stored = localStorage.getItem('sponsoros-demo');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as { enabled?: unknown; role?: unknown };
        if (typeof parsed.enabled === 'boolean') {
          setEnabled(parsed.enabled);
        }
        if (isDemoRole(parsed.role)) {
          setRole(parsed.role);
        } else {
          setRole('brand');
        }
      } catch {
        setEnabled(false);
        setRole('brand');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sponsoros-demo', JSON.stringify({ enabled, role }));
  }, [enabled, role]);

  return { enabled, setEnabled, role, setRole };
};
