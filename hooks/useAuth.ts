'use client';

import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { hasAdminAccess } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import { sanitizeRedirectPath } from '@/lib/auth-redirect';
import { QUERY_KEYS } from '@/lib/query-keys';
import { broadcastSessionEvent } from '@/lib/session-broadcast';
import { ApiClientError, authService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { LoginCredentials } from '@/types/auth.types';

export interface LoginPayload {
	credentials: LoginCredentials;
	redirectTo?: string | null;
}

export function useAuth() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const user = useAuthStore((state) => state.user);
	const status = useAuthStore((state) => state.status);
	const error = useAuthStore((state) => state.error);
	const sessionExpiresAt = useAuthStore((state) => state.sessionExpiresAt);
	const sessionExpired = useAuthStore((state) => state.sessionExpired);
	const setSession = useAuthStore((state) => state.setSession);
	const updateSessionExpiry = useAuthStore(
		(state) => state.updateSessionExpiry,
	);
	const setStatus = useAuthStore((state) => state.setStatus);
	const setError = useAuthStore((state) => state.setError);
	const markSessionExpired = useAuthStore(
		(state) => state.markSessionExpired,
	);
	const clearSession = useAuthStore((state) => state.clearSession);
	const addToast = useUiStore((state) => state.addToast);

	const checkSession = useCallback(async () => {
		setStatus('loading');
		try {
			const currentUser = await queryClient.fetchQuery({
				queryKey: QUERY_KEYS.auth.me(),
				queryFn: () => authService.getCurrentUser(),
				staleTime: 60_000,
			});
			setSession(currentUser);
			return currentUser;
		} catch (err) {
			if (err instanceof ApiClientError && err.statusCode === 403) {
				useAuthStore.getState().markForbidden();
			} else {
				clearSession();
			}
			return null;
		}
	}, [clearSession, queryClient, setSession, setStatus]);

	const refreshSession = useCallback(async () => {
		try {
			const refreshed = await authService.refresh();
			const refreshedUser = {
				id: refreshed.id,
				firstName: refreshed.firstName,
				lastName: refreshed.lastName,
				email: refreshed.email,
				role: refreshed.role,
			};
			setSession(refreshedUser, refreshed.accessTokenExpiresIn);
			updateSessionExpiry(refreshed.accessTokenExpiresIn);
			queryClient.setQueryData(QUERY_KEYS.auth.me(), refreshedUser);
			return true;
		} catch {
			markSessionExpired();
			queryClient.clear();
			broadcastSessionEvent('session_expired');
			return false;
		}
	}, [markSessionExpired, queryClient, setSession, updateSessionExpiry]);

	const loginMutation = useMutation({
		mutationFn: async (payload: LoginCredentials | LoginPayload) => {
			const credentials =
				'credentials' in payload ? payload.credentials : payload;
			const redirectTo =
				'credentials' in payload ? payload.redirectTo : undefined;
			const data = await authService.login(credentials);
			return { data, redirectTo };
		},
		onMutate: () => {
			setError(null);
			setStatus('loading');
		},
		onSuccess: ({ data: loginData, redirectTo }) => {
			const authUser = {
				id: loginData.id,
				firstName: loginData.firstName,
				lastName: loginData.lastName,
				email: loginData.email,
				role: loginData.role,
			};

			setSession(authUser, loginData.accessTokenExpiresIn);
			queryClient.setQueryData(QUERY_KEYS.auth.me(), authUser);
			broadcastSessionEvent('login');

			if (!hasAdminAccess(authUser.role)) {
				addToast({
					title: 'Access restricted',
					description:
						'Your account does not have administrator permissions.',
					variant: 'warning',
				});
				router.replace(APP_ROUTES.UNAUTHORIZED);
				return;
			}

			addToast({
				title: `Welcome back, ${authUser.firstName}`,
				description: 'Authenticated to Armoniq Admin.',
				variant: 'success',
			});
			router.replace(sanitizeRedirectPath(redirectTo));
		},
		onError: (err) => {
			const message =
				err instanceof Error
					? err.message
					: 'Unable to sign in. Please verify your credentials.';
			setError(message);
			setStatus('unauthenticated');
		},
	});

	const logoutMutation = useMutation({
		mutationFn: async () => {
			try {
				return await authService.logout();
			} catch {
				return { message: 'Signed out locally.' };
			}
		},
		onSettled: () => {
			clearSession();
			queryClient.clear();
			broadcastSessionEvent('logout');
			addToast({
				title: 'Signed out',
				description: 'Your administrative session has been closed.',
				variant: 'info',
			});
			router.replace(`${APP_ROUTES.LOGIN}?reason=signed_out`);
		},
	});

	return {
		user,
		status,
		error,
		sessionExpiresAt,
		sessionExpired,
		isAuthenticated: status === 'authenticated',
		isForbidden: status === 'forbidden',
		isLoading: status === 'loading' || status === 'idle',
		isAdmin: hasAdminAccess(user?.role),
		checkSession,
		refreshSession,
		login: loginMutation.mutateAsync,
		isLoggingIn: loginMutation.isPending,
		logout: logoutMutation.mutateAsync,
		isLoggingOut: logoutMutation.isPending,
	};
}
