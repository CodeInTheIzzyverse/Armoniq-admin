'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query-client';
import { registerHttpClientAuthCallbacks } from '@/services/api/http-client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { ToastContainer } from '@/components/UI/Toast/ToastContainer';

export interface AppProvidersProps {
	children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
	const [queryClient] = useState(() => createQueryClient());
	const theme = useUiStore((state) => state.theme);

	useEffect(() => {
		const root = document.documentElement;
		if (theme === 'system') {
			delete root.dataset.theme;
		} else {
			root.dataset.theme = theme;
		}
	}, [theme]);

	useEffect(() => {
		registerHttpClientAuthCallbacks({
			onUnauthorized: () => {
				useAuthStore.getState().clearSession();
				queryClient.clear();
			},
			onForbidden: () => {
				useAuthStore.getState().markForbidden();
			},
		});
	}, [queryClient]);

	return (
		<QueryClientProvider client={queryClient}>
			{children}
			<ToastContainer />
		</QueryClientProvider>
	);
}
