import { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { CommandMenu } from '@/components/command/CommandMenu';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/hooks/useTheme';
import { useDemoMode, type DemoRole } from '@/hooks/useDemoMode';
import { LayoutDashboard, Store, MessageSquare, Wand2, ShieldCheck } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';
import { AUTH0_ENABLED } from '@/components/auth/AuthProvider';
import { AuthControls } from '@/components/auth/AuthControls';

const navItems = [
  { to: '/', label: 'Landing', icon: Wand2 },
  { to: '/marketplace', label: 'Marketplace', icon: Store },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
];

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { toggleTheme, theme } = useTheme();
  const demo = useDemoMode();
  const location = useLocation();

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r border-border bg-panel/60 p-6 lg:flex">
        <div className="mb-8">
          <div className="font-display text-xl font-semibold text-text">SponsorOS</div>
          <p className="text-xs text-subtext">Sponsorship Marketplace + ROI Engine</p>
        </div>
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                  isActive ? 'bg-accent/15 text-accent' : 'text-subtext hover:bg-white/5'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-4 rounded-2xl border border-border bg-card/70 p-4 text-xs text-subtext">
          <div className="flex items-center justify-between">
            <span>Founder demo mode</span>
            <Switch checked={demo.enabled} onCheckedChange={demo.setEnabled} />
          </div>
          <p className="text-[11px] leading-relaxed text-subtext/90">
            Local-only shortcut. Switch identities (BRAND / SELLER / ADMIN) using seeded accounts.
          </p>
          <Select
            value={demo.role}
            onValueChange={(value) => demo.setRole(value as DemoRole)}
            disabled={!demo.enabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="brand">Brand</SelectItem>
              <SelectItem value="seller">Seller</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-panel/40 px-6 py-4">
          <div>
            <h1 className="font-display text-lg text-text">SponsorOS</h1>
            <p className="text-xs text-subtext">Futuristic sponsorship operating system</p>
          </div>
          <div className="flex items-center gap-3">
            {AUTH0_ENABLED ? <AuthControls /> : null}
            <Button variant="ghost" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Button>
            <Button asChild variant="outline">
              <NavLink to="/offer-builder">Create Offer</NavLink>
            </Button>
          </div>
        </header>
        <main className="flex-1 px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
          <CommandMenu />
        </main>
      </div>
    </div>
  );
};
