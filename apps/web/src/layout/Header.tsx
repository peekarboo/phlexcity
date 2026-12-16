import { Menu } from 'lucide-react';
import { Link } from 'react-router';
import { LogoMark } from '../components/brand/Logo';
import { Avatar, Badge, IconButton } from '../components/ui';

export function Header({ menuOpen, onOpenMenu }: { menuOpen: boolean; onOpenMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800 bg-ink-950/80 backdrop-blur-lg">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
        <IconButton
          label="Open navigation"
          icon={<Menu aria-hidden="true" className="size-5" />}
          onClick={onOpenMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-haspopup="dialog"
          className="lg:hidden"
        />
        <Link to="/" aria-label="Phlexcity home" className="rounded-lg lg:hidden">
          <LogoMark className="size-8" />
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <Badge tone="brand" dot className="hidden sm:inline-flex">
            Foundation preview
          </Badge>
          <Link
            to="/profile"
            aria-label="Your profile"
            className="rounded-full transition-transform hover:scale-105"
          >
            <Avatar name="Guest" size="sm" />
          </Link>
        </div>
      </div>
    </header>
  );
}
