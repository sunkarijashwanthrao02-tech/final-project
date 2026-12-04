import {
  Bot,
  Briefcase,
  ClipboardCheck,
  Compass,
  FolderGit2,
  IdCard,
  LayoutDashboard,
  Map,
  MessagesSquare,
  Settings,
  Trophy,
  TrendingUp,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleKey } from '@shared/engine/modules';

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly module?: ModuleKey;
  readonly step?: number;
}

export const JOURNEY_NAV: readonly NavItem[] = [
  { to: '/discover', label: 'Discover', icon: Compass, module: 'discover', step: 1 },
  { to: '/roadmap', label: 'Roadmap', icon: Map, module: 'roadmap', step: 2 },
  { to: '/learn', label: 'Learn & Upskill', icon: ClipboardCheck, module: 'learn', step: 3 },
  { to: '/build', label: 'Build & Showcase', icon: FolderGit2, module: 'build', step: 4 },
  { to: '/opportunities', label: 'Opportunities', icon: Trophy, module: 'opportunities', step: 5 },
  { to: '/identity', label: 'Professional Identity', icon: IdCard, module: 'identity', step: 6 },
  { to: '/jobs', label: 'Internships & Jobs', icon: Briefcase, module: 'jobs', step: 7 },
  { to: '/agent', label: 'AI Career Agent', icon: Bot, module: 'agent', step: 8 },
];

export const PRACTICE_NAV: readonly NavItem[] = [
  { to: '/assessment', label: 'Skill Assessment Lab', icon: ClipboardCheck },
  { to: '/interview', label: 'Interview Simulator', icon: MessagesSquare },
];

export const ACCOUNT_NAV: readonly NavItem[] = [
  { to: '/impact', label: 'Impact', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const DASHBOARD_NAV: NavItem = {
  to: '/dashboard',
  label: 'Dashboard',
  icon: LayoutDashboard,
};
