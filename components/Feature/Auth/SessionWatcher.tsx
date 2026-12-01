'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { subscribeToSessionEvents } from '@/lib/session-broadcast';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

const REFRESH_LEAD_TIME_MS = 60_000;
const MIN_REFRESH_DELAY_MS = 5_000;

export function SessionWatcher() {
	const queryClient = useQueryClient();
	const {
		status,
		sessionExpiresAt,
		refreshSession,
		checkSession,
	} = useAuth();

	// Proactively refresh the access token shortly before it expires
	useEffect(() => {
		if (status !== 'authenticated' || !sessionExpiresAt) {
			return;
		}

		const delay = Math.max(
			sessionExpiresAt - Date.now() - REFRESH_LEAD_TIME_MS,
			MIN_REFRESH_DELAY_MS,
		);

		const timer = setTimeout(() => {
			void refreshSession();
		}, delay);

		return () => clearTimeout(timer);
	}, [status, sessionExpiresAt, refreshSession]);

	// Synchronize sign-out, session expiration, and sign-in across open browser tabs
	useEffect(() => {
		return subscribeToSessionEvents((event) => {
			if (event === 'logout') {
				useAuthStore.getState().clearSession();
				queryClient.clear();
				useUiStore.getState().addToast({
					title: 'Signed out',
					description:
						'Your session was closed in another browser tab.',
					variant: 'info',
				});
			} else if (event === 'session_expired') {
				useAuthStore.getState().markSessionExpired();
				queryClient.clear();
			} else if (
				event === 'login' &&
				useAuthStore.getState().status !== 'authenticated'
			) {
				void checkSession();
			}
		});
	}, [checkSession, queryClient]);

	return null;
}
