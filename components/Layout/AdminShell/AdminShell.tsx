'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { getRoutePermission } from '@/constants/permissions';
import { APP_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';
import { RouteGuard } from '@/components/Feature/Auth/RouteGuard';
import { SessionWatcher } from '@/components/Feature/Auth/SessionWatcher';
import { AdminHeader } from '@/components/Layout/Header/AdminHeader';
import { Sidebar } from '@/components/Layout/Navbar/Sidebar';
import { MobileDrawer } from '@/components/Layout/MobileMenu/MobileDrawer';
import { AdminFooter } from '@/components/Layout/Footer/AdminFooter';
import './AdminShell.scss';

export interface AdminShellProps {
	children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
	const pathname = usePathname() || APP_ROUTES.HOME;

	const isPublicRoute = PUBLIC_ROUTES.some(
		(route) => pathname === route || pathname.startsWith(`${route}/`),
	);

	if (isPublicRoute) {
		return (
			<>
				<SessionWatcher />
				<div className="public-shell">{children}</div>
			</>
		);
	}

	const requiredPermission = getRoutePermission(pathname);

	return (
		<>
			<SessionWatcher />
			<RouteGuard requiredPermission={requiredPermission}>
				<div className="admin-shell">
					<a href="#main-content" className="skip-link">
						Skip to main content
					</a>

					<Sidebar />
					<MobileDrawer />

					<div className="admin-shell__workspace">
						<AdminHeader />
						<main
							id="main-content"
							className="admin-shell__main"
							tabIndex={-1}
						>
							<div className="admin-shell__container">{children}</div>
						</main>
						<AdminFooter />
					</div>
				</div>
			</RouteGuard>
		</>
	);
}
