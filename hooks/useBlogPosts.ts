'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { BLOG_STATUS_META } from '@/lib/blog-utils';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { blogService } from '@/services/api/blog.service';
import { useUiStore } from '@/store/ui.store';
import type {
	BlogPostRecord,
	BlogPostsQueryParams,
	CreateBlogPostPayload,
	UpdateBlogPostPayload,
} from '@/types/blog.types';

export function useAdminBlogPosts(params?: BlogPostsQueryParams) {
	const query = params ?? {};
	return useQuery({
		queryKey: QUERY_KEYS.blog.list(query as Record<string, unknown>),
		queryFn: () => blogService.listAdmin(query),
		placeholderData: keepPreviousData,
		staleTime: 20_000,
	});
}

export function useBlogPost(id: string | null) {
	return useQuery({
		queryKey: QUERY_KEYS.blog.detail(id ?? ''),
		queryFn: () => blogService.getByIdOrSlug(id!),
		enabled: Boolean(id),
		staleTime: 20_000,
	});
}

export function useCreateBlogPost() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateBlogPostPayload) =>
			blogService.create(payload),
		onSuccess: (created: BlogPostRecord) => {
			queryClient.setQueryData(
				QUERY_KEYS.blog.detail(created.id),
				created,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.blog.all,
			});
			addToast({
				variant: 'success',
				title:
					created.status === 'PUBLISHED'
						? 'Blog post published'
						: 'Blog post saved',
				description: `"${created.title}" (${BLOG_STATUS_META[created.status].label}) has been created.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to create blog post',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not save the blog post. Please try again.',
			});
		},
	});
}

export function useUpdateBlogPost() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateBlogPostPayload;
		}) => blogService.update(id, payload),
		onSuccess: (updated: BlogPostRecord) => {
			queryClient.setQueryData(
				QUERY_KEYS.blog.detail(updated.id),
				updated,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.blog.all,
			});
			addToast({
				variant: 'success',
				title: 'Blog post updated',
				description: `"${updated.title}" is now ${BLOG_STATUS_META[updated.status].label}.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to update blog post',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not synchronize blog post changes.',
			});
		},
	});
}

export function useDeleteBlogPost() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string }) => blogService.remove(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.blog.all,
			});
			addToast({
				variant: 'success',
				title: 'Blog post deleted',
				description: 'The editorial article has been permanently removed.',
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to delete blog post',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not delete the blog post.',
			});
		},
	});
}
