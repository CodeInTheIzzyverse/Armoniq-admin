'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { settingsService } from '@/services/api/settings.service';
import { useUiStore } from '@/store/ui.store';
import type {
	StoreSettingsRecord,
	UpdateStoreSettingsPayload,
} from '@/types/settings.types';

export function useStoreSettings() {
	return useQuery({
		queryKey: QUERY_KEYS.settings.store(),
		queryFn: () => settingsService.get(),
		staleTime: 60_000,
	});
}

export function useUpdateStoreSettings() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: UpdateStoreSettingsPayload) =>
			settingsService.update(payload),
		onSuccess: (updated: StoreSettingsRecord) => {
			queryClient.setQueryData(QUERY_KEYS.settings.store(), updated);
			addToast({
				variant: 'success',
				title: 'Store settings saved',
				description: `Branding and configuration for "${updated.storeName}" are now live.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to save store settings',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not update store settings. Please try again.',
			});
		},
	});
}
