import { Construction } from 'lucide-react';
import { NavLink } from 'react-router';
import { Logo } from '../components/brand/Logo';
import { cn } from '../lib/cn';
import { accountNav, type NavItem, primaryNav } from './navigation';

function NavItemLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const Icon = item.icon;
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
            isActive
              ? 'bg-brand-500/15 text-white shadow-[inset_2px_0_0_0_var(--color-brand-400)]'
              : 'text-ink-300 hover:bg-ink-800 hover:text-white',
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              aria-hidden="true"
              className={cn(
                'size-5 shrink-0',
                isActive ? 'text-brand-300' : 'text-ink-400 group-hover:text-ink-200',
              )}
            />
            {item.label}
          </>
        )}
      </NavLink>
    </li>
  );
}

/** Sidebar contents, shared by the desktop rail and the mobile drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <NavLinkHome onNavigate={onNavigate} />
      <nav aria-label="Main" className="flex flex-1 flex-col gap-6">
        <ul className="flex flex-col gap-1">
          {primaryNav.map((item) => (
            <NavItemLink key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </ul>
        <div>
          <p className="px-3 pb-2 text-xs font-semibold tracking-wider text-ink-400 uppercase">
            You
          </p>
          <ul className="flex flex-col gap-1">
            {accountNav.map((item) => (
              <NavItemLink key={item.to} item={item} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      </nav>
      <div className="rounded-2xl border border-brand-500/25 bg-gradient-to-br from-brand-600/20 via-ink-850 to-flare-500/10 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Construction aria-hidden="true" className="size-4 text-warning-400" />
          The city is being built
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-300">
          Shared rooms, avatars and live hangouts arrive in upcoming milestones.
        </p>
      </div>
    </div>
  );
}

function NavLinkHome({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <NavLink
      to="/"
      onClick={onNavigate}
      aria-label="Phlexcity home"
      className="rounded-xl px-2 py-1"
    >
      <Logo />
    </NavLink>
  );
}
