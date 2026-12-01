'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { APP_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { AdminHeader } from '@/components/Layout/Header/AdminHeader';
import { Sidebar } from '@/components/Layout/Navbar/Sidebar';
import { MobileDrawer } from '@/components/Layout/MobileMenu/MobileDrawer';
import { AdminFooter } from '@/components/Layout/Footer/AdminFooter';
import { AccessDenied } from '@/components/UI/AccessDenied/AccessDenied';
import './AdminShell.scss';

export interface AdminShellProps {
	children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
	const pathname = usePathname() || APP_ROUTES.HOME;
	const router = useRouter();
	const {
		user,
		status,
		isAdmin,
		isForbidden,
		checkSession,
		logout,
		isLoggingOut,
	} = useAuth();

	const isPublicRoute = PUBLIC_ROUTES.some(
		(route) => pathname === route || pathname.startsWith(`${route}/`),
	);

	useEffect(() => {
		if (!isPublicRoute && status === 'idle') {
			void checkSession();
		}
	}, [isPublicRoute, status, checkSession]);

	useEffect(() => {
		if (!isPublicRoute && status === 'unauthenticated') {
			router.replace(APP_ROUTES.LOGIN);
		}
	}, [isPublicRoute, status, router]);

	if (isPublicRoute) {
		return <div className="public-shell">{children}</div>;
	}

	if (status === 'idle' || status === 'loading') {
		return (
			<div
				className="admin-shell-loading"
				role="status"
				aria-label="Verifying administrator session"
			>
				<span className="admin-shell-loading__spinner" aria-hidden="true" />
				<p className="admin-shell-loading__text">
					Verifying Armoniq Admin session...
				</p>
			</div>
		);
	}

	if (isForbidden || (status === 'authenticated' && !isAdmin)) {
		return (
			<AccessDenied
				userEmail={user?.email}
				currentRole={user?.role}
				onSignOut={() => void logout()}
				isSigningOut={isLoggingOut}
			/>
		);
	}

	if (status === 'unauthenticated') {
		return null;
	}

	return (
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
	);
}
