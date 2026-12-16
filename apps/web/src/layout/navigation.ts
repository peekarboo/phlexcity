import {
  Armchair,
  CalendarDays,
  Compass,
  House,
  type LucideIcon,
  MessageCircle,
  UserRound,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  description: string;
  /** Match only the exact path (for "/"). */
  end?: boolean;
}

/** Primary navigation. Order here is the order shown in the sidebar. */
export const primaryNav: NavItem[] = [
  {
    to: '/',
    label: 'Home',
    icon: House,
    end: true,
    description: 'Your starting point in the city',
  },
  {
    to: '/explore',
    label: 'Explore',
    icon: Compass,
    description: 'Discover spaces and communities',
  },
  {
    to: '/hangout',
    label: 'Hangout',
    icon: Armchair,
    description: 'Shared rooms you build together',
  },
  {
    to: '/events',
    label: 'Events',
    icon: CalendarDays,
    description: 'What’s happening around the city',
  },
  {
    to: '/messages',
    label: 'Messages',
    icon: MessageCircle,
    description: 'Conversations with people you meet',
  },
];

export const accountNav: NavItem[] = [
  { to: '/profile', label: 'Profile', icon: UserRound, description: 'How others see you' },
];
