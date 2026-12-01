'use client';

import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { hasAdminAccess } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError, authService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { LoginCredentials } from '@/types/auth.types';

export function useAuth() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const user = useAuthStore((state) => state.user);
	const status = useAuthStore((state) => state.status);
	const error = useAuthStore((state) => state.error);
	const setSession = useAuthStore((state) => state.setSession);
	const setStatus = useAuthStore((state) => state.setStatus);
	const setError = useAuthStore((state) => state.setError);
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

	const loginMutation = useMutation({
		mutationFn: (credentials: LoginCredentials) =>
			authService.login(credentials),
		onMutate: () => {
			setError(null);
			setStatus('loading');
		},
		onSuccess: (loginData) => {
			const authUser = {
				id: loginData.id,
				firstName: loginData.firstName,
				lastName: loginData.lastName,
				email: loginData.email,
				role: loginData.role,
			};

			setSession(authUser);
			queryClient.setQueryData(QUERY_KEYS.auth.me(), authUser);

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
			router.replace(APP_ROUTES.DASHBOARD);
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
		mutationFn: () => authService.logout(),
		onSettled: () => {
			clearSession();
			queryClient.clear();
			addToast({
				title: 'Signed out',
				description: 'Your administrative session has been closed.',
				variant: 'info',
			});
			router.replace(APP_ROUTES.LOGIN);
		},
	});

	return {
		user,
		status,
		error,
		isAuthenticated: status === 'authenticated',
		isForbidden: status === 'forbidden',
		isLoading: status === 'loading' || status === 'idle',
		isAdmin: hasAdminAccess(user?.role),
		checkSession,
		login: loginMutation.mutateAsync,
		isLoggingIn: loginMutation.isPending,
		logout: logoutMutation.mutateAsync,
		isLoggingOut: logoutMutation.isPending,
	};
}
