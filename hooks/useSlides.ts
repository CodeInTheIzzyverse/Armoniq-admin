'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { computeOrderUpdates } from '@/lib/reorder';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { slidesService } from '@/services/api/slides.service';
import { useUiStore } from '@/store/ui.store';
import type { PaginatedResponse } from '@/types/dashboard.types';
import type {
	CreateSlidePayload,
	SlideRecord,
	UpdateSlidePayload,
} from '@/types/marketing.types';

const SLIDES_LIST_KEY = QUERY_KEYS.slides.list({ page: 1, limit: 100 });

export function useSlidesList() {
	return useQuery({
		queryKey: SLIDES_LIST_KEY,
		queryFn: async () => {
			const response = await slidesService.list({ page: 1, limit: 100 });
			return {
				...response,
				data: [...response.data].sort((a, b) => a.order - b.order),
			};
		},
	});
}

export function useCreateSlide() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateSlidePayload) =>
			slidesService.create(payload),
		onSuccess: (created) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.slides.all,
			});
			addToast({
				title: 'Slide created',
				description: `"${created.title}" has been added to the homepage carousel.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Could not create slide',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Please review the slide details and try again.',
				variant: 'error',
			});
		},
	});
}

export function useUpdateSlide() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateSlidePayload;
		}) => slidesService.update(id, payload),
		onSuccess: (updated) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.slides.all,
			});
			addToast({
				title: 'Slide updated',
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
						: 'Could not update the slide.',
				variant: 'error',
			});
		},
	});
}

export function useDeleteSlide() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string; title?: string }) =>
			slidesService.remove(id),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.slides.all,
			});
			addToast({
				title: 'Slide deleted',
				description: variables.title
					? `"${variables.title}" has been removed.`
					: 'Slide removed successfully.',
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Deletion failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not delete the slide.',
				variant: 'error',
			});
		},
	});
}

export function useReorderSlides() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: async (orderedSlides: readonly SlideRecord[]) => {
			const updates = computeOrderUpdates(
				orderedSlides,
				(item) => item.order,
			);
			if (updates.length === 0) {
				return orderedSlides;
			}
			await Promise.all(
				updates.map(({ id, order }) =>
					slidesService.update(id, { order }),
				),
			);
			return orderedSlides.map((item, index) => ({
				...item,
				order: index,
			}));
		},
		onMutate: async (orderedSlides) => {
			await queryClient.cancelQueries({
				queryKey: QUERY_KEYS.slides.all,
			});
			const previous =
				queryClient.getQueryData<PaginatedResponse<SlideRecord>>(
					SLIDES_LIST_KEY,
				);
			if (previous) {
				queryClient.setQueryData<PaginatedResponse<SlideRecord>>(
					SLIDES_LIST_KEY,
					{
						...previous,
						data: orderedSlides.map((item, index) => ({
							...item,
							order: index,
						})),
					},
				);
			}
			return { previous };
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.slides.all,
			});
			addToast({
				title: 'Slide order saved',
				description: 'Carousel display order synchronized with the API.',
				variant: 'info',
			});
		},
		onError: (err, _variables, context) => {
			if (context?.previous) {
				queryClient.setQueryData(SLIDES_LIST_KEY, context.previous);
			}
			addToast({
				title: 'Reorder failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not save slide order. Previous order restored.',
				variant: 'error',
			});
		},
	});
}
