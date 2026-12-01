'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
	LogOut,
	Menu,
	Monitor,
	Moon,
	Settings,
	Sun,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES, getPageMetaByPathname } from '@/constants/routes';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { useAuth } from '@/hooks/useAuth';
import { useUiStore, type ThemeMode } from '@/store/ui.store';
import './AdminHeader.scss';

function ThemeIcon({ theme }: { theme: ThemeMode }) {
	if (theme === 'light') {
		return <Sun size={18} aria-hidden="true" />;
	}
	if (theme === 'dark') {
		return <Moon size={18} aria-hidden="true" />;
	}
	return <Monitor size={18} aria-hidden="true" />;
}

function getUserInitials(firstName?: string, lastName?: string): string {
	const first = firstName?.trim().charAt(0) ?? '';
	const last = lastName?.trim().charAt(0) ?? '';
	return (first + last).toUpperCase() || 'AD';
}

export function AdminHeader() {
	const pathname = usePathname() || APP_ROUTES.DASHBOARD;
	const pageMeta = getPageMetaByPathname(pathname);
	const mobileDrawerOpen = useUiStore((state) => state.mobileDrawerOpen);
	const openMobileDrawer = useUiStore((state) => state.openMobileDrawer);
	const theme = useUiStore((state) => state.theme);
	const cycleTheme = useUiStore((state) => state.cycleTheme);
	const { user, logout, isLoggingOut } = useAuth();

	const initials = getUserInitials(user?.firstName, user?.lastName);
	const fullName = user
		? `${user.firstName} ${user.lastName}`.trim()
		: 'Administrator';

	return (
		<header className="admin-header">
			<div className="admin-header__left">
				<button
					type="button"
					className="admin-header__menu-btn"
					onClick={openMobileDrawer}
					aria-label="Open navigation menu"
					aria-expanded={mobileDrawerOpen}
					aria-controls="mobile-admin-drawer"
				>
					<Menu size={20} aria-hidden="true" />
				</button>

				<div className="admin-header__heading">
					<p className="admin-header__title">{pageMeta.title}</p>
					{pageMeta.description && (
						<p className="admin-header__subtitle">
							{pageMeta.description}
						</p>
					)}
				</div>
			</div>

			<div className="admin-header__actions">
				<button
					type="button"
					className="admin-header__icon-btn"
					onClick={cycleTheme}
					aria-label={`Switch theme (current: ${theme})`}
				>
					<ThemeIcon theme={theme} />
				</button>

				<PermissionGate permission={ADMIN_PERMISSIONS.SETTINGS_MANAGE}>
					<Link
						href={APP_ROUTES.SETTINGS}
						className="admin-header__icon-btn"
						aria-label="Store Settings"
					>
						<Settings size={18} aria-hidden="true" />
					</Link>
				</PermissionGate>

				<div className="admin-header__user">
					<span className="admin-header__avatar" aria-hidden="true">
						{initials}
					</span>
					<div className="admin-header__user-info">
						<span className="admin-header__user-name">
							{fullName}
						</span>
						<span className="admin-header__user-role font-mono">
							{user?.role ?? 'ADMIN'}
						</span>
					</div>
				</div>

				<button
					type="button"
					className="admin-header__logout-btn"
					onClick={() => void logout()}
					disabled={isLoggingOut}
					aria-label="Sign out"
				>
					<LogOut size={17} aria-hidden="true" />
					<span className="admin-header__logout-label">Sign out</span>
				</button>
			</div>
		</header>
	);
}
