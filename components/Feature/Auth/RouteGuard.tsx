'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { AdminPermission } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import { buildLoginRedirectUrl } from '@/lib/auth-redirect';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { AccessDenied } from '@/components/UI/AccessDenied/AccessDenied';

export interface RouteGuardProps {
	children: ReactNode;
	requiredPermission?: AdminPermission;
}

export function RouteGuard({
	children,
	requiredPermission,
}: RouteGuardProps) {
	const pathname = usePathname() || APP_ROUTES.DASHBOARD;
	const router = useRouter();
	const {
		user,
		status,
		isAdmin,
		isForbidden,
		sessionExpired,
		checkSession,
		logout,
		isLoggingOut,
	} = useAuth();
	const { can } = usePermissions();

	useEffect(() => {
		if (status === 'idle') {
			void checkSession();
		}
	}, [status, checkSession]);

	useEffect(() => {
		if (status === 'unauthenticated') {
			const loginUrl = buildLoginRedirectUrl({
				pathname,
				reason: sessionExpired ? 'expired' : undefined,
			});
			router.replace(loginUrl);
		}
	}, [status, pathname, sessionExpired, router]);

	if (status === 'idle' || status === 'loading') {
		return (
			<div
				className="admin-shell-loading"
				role="status"
				aria-label="Verifying administrator session"
			>
				<span
					className="admin-shell-loading__spinner"
					aria-hidden="true"
				/>
				<p className="admin-shell-loading__text">
					Verifying Armoniq Admin session...
				</p>
			</div>
		);
	}

	const lacksPermission =
		Boolean(requiredPermission) && !can(requiredPermission!);

	if (isForbidden || (status === 'authenticated' && (!isAdmin || lacksPermission))) {
		return (
			<AccessDenied
				userEmail={user?.email}
				currentRole={user?.role}
				message={
					lacksPermission && isAdmin
						? `Your account does not include the "${requiredPermission}" permission required to view this section.`
						: undefined
				}
				onSignOut={() => void logout()}
				isSigningOut={isLoggingOut}
			/>
		);
	}

	if (status === 'unauthenticated') {
		return null;
	}

	return <>{children}</>;
}
