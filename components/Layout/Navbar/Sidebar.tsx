'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, Music2 } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { ADMIN_NAV_GROUPS, APP_ROUTES } from '@/constants/routes';
import { NavIcon } from '@/components/UI/NavIcon/NavIcon';
import { usePermissions } from '@/hooks/usePermissions';
import { useUiStore } from '@/store/ui.store';
import './Sidebar.scss';

export function isNavItemActive(pathname: string, href: string): boolean {
	if (href === APP_ROUTES.DASHBOARD) {
		return pathname === APP_ROUTES.DASHBOARD || pathname === APP_ROUTES.HOME;
	}
	return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
	const pathname = usePathname() || APP_ROUTES.DASHBOARD;
	const collapsed = useUiStore((state) => state.sidebarCollapsed);
	const toggleSidebar = useUiStore((state) => state.toggleSidebar);
	const { can } = usePermissions();

	const visibleGroups = ADMIN_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter(
			(item) => !item.requiredPermission || can(item.requiredPermission),
		),
	})).filter((group) => group.items.length > 0);

	return (
		<aside
			className={`admin-sidebar ${collapsed ? 'admin-sidebar--collapsed' : ''}`}
			aria-label="Sidebar"
		>
			<div className="admin-sidebar__brand">
				<Link
					href={APP_ROUTES.DASHBOARD}
					className="admin-sidebar__logo-link"
					aria-label={`${BRAND.adminName} — Go to Dashboard`}
				>
					<span className="admin-sidebar__logo-mark" aria-hidden="true">
						<Music2 size={20} />
					</span>
					{!collapsed && (
						<span className="admin-sidebar__logo-copy">
							<span className="admin-sidebar__logo-title">
								{BRAND.name}
							</span>
							<span className="admin-sidebar__logo-sub">
								Admin Console
							</span>
						</span>
					)}
				</Link>

				<button
					type="button"
					className="admin-sidebar__collapse-btn"
					onClick={toggleSidebar}
					aria-expanded={!collapsed}
					aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
				>
					{collapsed ? (
						<ChevronRight size={16} aria-hidden="true" />
					) : (
						<ChevronLeft size={16} aria-hidden="true" />
					)}
				</button>
			</div>

			<nav className="admin-sidebar__nav" aria-label="Primary">
				{visibleGroups.map((group) => (
					<div key={group.id} className="admin-sidebar__group">
						{!collapsed && (
							<p className="admin-sidebar__group-label">
								{group.label}
							</p>
						)}
						<ul className="admin-sidebar__list">
							{group.items.map((item) => {
								const active = isNavItemActive(pathname, item.href);
								return (
									<li key={item.id}>
										<Link
											href={item.href}
											className="admin-sidebar__link"
											aria-current={
												active ? 'page' : undefined
											}
											aria-label={
												collapsed ? item.label : undefined
											}
										>
											<span className="admin-sidebar__link-icon">
												<NavIcon name={item.icon} />
											</span>
											{!collapsed && (
												<span className="admin-sidebar__link-text">
													{item.label}
												</span>
											)}
										</Link>
									</li>
								);
							})}
						</ul>
					</div>
				))}
			</nav>

			<div className="admin-sidebar__footer">
				<span className="admin-sidebar__version font-mono">
					{collapsed ? `v${BRAND.version}` : `${BRAND.name} v${BRAND.version}`}
				</span>
			</div>
		</aside>
	);
}
