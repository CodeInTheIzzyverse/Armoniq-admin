'use client';

import { AccessDenied } from '@/components/UI/AccessDenied/AccessDenied';
import { useAuth } from '@/hooks/useAuth';

export default function UnauthorizedPage() {
	const { user, logout, isLoggingOut } = useAuth();

	return (
		<main id="main-content" tabIndex={-1}>
			<AccessDenied
				userEmail={user?.email}
				currentRole={user?.role}
				onSignOut={user ? () => void logout() : undefined}
				isSigningOut={isLoggingOut}
			/>
		</main>
	);
}
