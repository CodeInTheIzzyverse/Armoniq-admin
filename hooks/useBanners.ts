'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { computeOrderUpdates } from '@/lib/reorder';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { bannersService } from '@/services/api/banners.service';
import { useUiStore } from '@/store/ui.store';
import type { PaginatedResponse } from '@/types/dashboard.types';
import type {
	BannerRecord,
	CreateBannerPayload,
	UpdateBannerPayload,
} from '@/types/marketing.types';

const BANNERS_LIST_KEY = QUERY_KEYS.banners.list({ page: 1, limit: 100 });

export function useBannersList() {
	return useQuery({
		queryKey: BANNERS_LIST_KEY,
		queryFn: async () => {
			const response = await bannersService.list({ page: 1, limit: 100 });
			return {
				...response,
				data: [...response.data].sort(
					(a, b) => a.position - b.position,
				),
			};
		},
	});
}

export function useCreateBanner() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateBannerPayload) =>
			bannersService.create(payload),
		onSuccess: (created) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.banners.all,
			});
			addToast({
				title: 'Banner created',
				description: `"${created.title}" has been added to promotional banners.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Could not create banner',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Please review the banner details and try again.',
				variant: 'error',
			});
		},
	});
}

export function useUpdateBanner() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateBannerPayload;
		}) => bannersService.update(id, payload),
		onSuccess: (updated) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.banners.all,
			});
			addToast({
				title: 'Banner updated',
				description: `"${updated.title}" changes were saved.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Update failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not update the banner.',
				variant: 'error',
			});
		},
	});
}

export function useDeleteBanner() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string; title?: string }) =>
			bannersService.remove(id),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.banners.all,
			});
			addToast({
				title: 'Banner deleted',
				description: variables.title
					? `"${variables.title}" has been removed.`
					: 'Banner removed successfully.',
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Deletion failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not delete the banner.',
				variant: 'error',
			});
		},
	});
}

export function useReorderBanners() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: async (orderedBanners: readonly BannerRecord[]) => {
			const updates = computeOrderUpdates(
				orderedBanners,
				(item) => item.position,
			);
			if (updates.length === 0) {
				return orderedBanners;
			}
			await Promise.all(
				updates.map(({ id, order }) =>
					bannersService.update(id, { position: order }),
				),
			);
			return orderedBanners.map((item, index) => ({
				...item,
				position: index,
			}));
		},
		onMutate: async (orderedBanners) => {
			await queryClient.cancelQueries({
				queryKey: QUERY_KEYS.banners.all,
			});
			const previous =
				queryClient.getQueryData<PaginatedResponse<BannerRecord>>(
					BANNERS_LIST_KEY,
				);
			if (previous) {
				queryClient.setQueryData<PaginatedResponse<BannerRecord>>(
					BANNERS_LIST_KEY,
					{
						...previous,
						data: orderedBanners.map((item, index) => ({
							...item,
							position: index,
						})),
					},
				);
			}
			return { previous };
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.banners.all,
			});
			addToast({
				title: 'Banner order saved',
				description: 'Display positions were synchronized with the API.',
				variant: 'info',
			});
		},
		onError: (err, _variables, context) => {
			if (context?.previous) {
				queryClient.setQueryData(BANNERS_LIST_KEY, context.previous);
			}
			addToast({
				title: 'Reorder failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not save banner order. Previous order restored.',
				variant: 'error',
			});
		},
	});
}
