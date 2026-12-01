'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { productsService } from '@/services/api/products.service';
import { reviewsService } from '@/services/api/reviews.service';
import { useUiStore } from '@/store/ui.store';
import type { AdminReviewRecord } from '@/types/review.types';

export function useAdminReviews() {
	const productsQuery = useQuery({
		queryKey: QUERY_KEYS.products.list({ page: 1, limit: 100 }),
		queryFn: () => productsService.list({ page: 1, limit: 100 }),
		staleTime: 60_000,
	});

	const products = productsQuery.data?.data ?? [];

	const reviewsQuery = useQuery({
		queryKey: QUERY_KEYS.reviews.list({ productCount: products.length }),
		queryFn: () => reviewsService.listAllAdmin(products),
		enabled: !productsQuery.isLoading,
		staleTime: 20_000,
	});

	return {
		products,
		reviews: reviewsQuery.data ?? [],
		isLoading: productsQuery.isLoading || reviewsQuery.isLoading,
		isFetching: productsQuery.isFetching || reviewsQuery.isFetching,
		isError: productsQuery.isError || reviewsQuery.isError,
		refetch: async () => {
			await productsQuery.refetch();
			await reviewsQuery.refetch();
		},
	};
}

export function useModerateReview() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			isApproved,
		}: {
			id: string;
			isApproved: boolean;
		}) => reviewsService.moderate(id, isApproved),
		onSuccess: (updated: AdminReviewRecord) => {
			queryClient.setQueriesData<AdminReviewRecord[]>(
				{ queryKey: QUERY_KEYS.reviews.all },
				(prev) =>
					prev?.map((item) =>
						item.id === updated.id
							? { ...item, isApproved: updated.isApproved }
							: item,
					),
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			addToast({
				variant: 'success',
				title: updated.isApproved
					? 'Review approved'
					: 'Review hidden from storefront',
				description: `"${updated.title}" moderation status has been updated.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to moderate review',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not update review moderation status.',
			});
		},
	});
}

export function useDeleteReview() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string }) => reviewsService.remove(id),
		onSuccess: (_data, variables) => {
			queryClient.setQueriesData<AdminReviewRecord[]>(
				{ queryKey: QUERY_KEYS.reviews.all },
				(prev) => prev?.filter((item) => item.id !== variables.id),
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			addToast({
				variant: 'success',
				title: 'Review deleted',
				description:
					'The review was permanently removed and product ratings were recalculated.',
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to delete review',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not remove the review. Please try again.',
			});
		},
	});
}
