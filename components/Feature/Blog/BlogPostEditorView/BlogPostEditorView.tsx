'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import {
	useBlogPost,
	useCreateBlogPost,
	useDeleteBlogPost,
	useUpdateBlogPost,
} from '@/hooks/useBlogPosts';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { BlogPostForm } from '@/components/Feature/Blog/BlogPostForm/BlogPostForm';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import {
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type { CreateBlogPostPayload } from '@/types/blog.types';

export interface BlogPostEditorViewProps {
	mode: 'create' | 'edit';
	postId?: string;
}

export function BlogPostEditorView({ mode, postId }: BlogPostEditorViewProps) {
	const router = useRouter();
	const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

	const postQuery = useBlogPost(mode === 'edit' ? (postId ?? null) : null);
	const createMutation = useCreateBlogPost();
	const updateMutation = useUpdateBlogPost();
	const deleteMutation = useDeleteBlogPost();

	const handleSubmit = async (payload: CreateBlogPostPayload) => {
		if (mode === 'create') {
			await createMutation.mutateAsync(payload);
			router.push(APP_ROUTES.BLOG);
			return;
		}
		if (postId) {
			await updateMutation.mutateAsync({ id: postId, payload });
		}
	};

	const handleConfirmDelete = async () => {
		if (!postId) {
			return;
		}
		await deleteMutation.mutateAsync({ id: postId });
		setConfirmDeleteOpen(false);
		router.push(APP_ROUTES.BLOG);
	};

	const renderEditorContent = () => {
		if (mode === 'edit' && postQuery.isLoading) {
			return (
				<div className="blog-editor-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading blog post editor"
					/>
				</div>
			);
		}
		if (mode === 'edit' && (postQuery.isError || !postQuery.data)) {
			return (
				<div className="blog-editor-surface">
					<WidgetError
						title="Unable to load blog post"
						message="The requested article could not be found or retrieved from the Armoniq API."
						onRetry={() => void postQuery.refetch()}
					/>
				</div>
			);
		}
		return (
			<BlogPostForm
				mode={mode}
				initialPost={mode === 'edit' ? postQuery.data : undefined}
				isSubmitting={
					createMutation.isPending || updateMutation.isPending
				}
				onSubmit={handleSubmit}
			/>
		);
	};

	return (
		<div className="blog-editor-page">
			<div className="blog-editor-page__top">
				<Link href={APP_ROUTES.BLOG} className="blog-editor-page__back">
					<ArrowLeft size={16} aria-hidden="true" />
					<span>Back to Blog Posts</span>
				</Link>

				{mode === 'edit' && postQuery.data && (
					<PermissionGate permission={ADMIN_PERMISSIONS.BLOG_MANAGE}>
						<Button
							variant="danger"
							size="sm"
							onClick={() => setConfirmDeleteOpen(true)}
						>
							<Trash2 size={15} aria-hidden="true" />
							<span>Delete Post</span>
						</Button>
					</PermissionGate>
				)}
			</div>

			{renderEditorContent()}

			<ConfirmDialog
				open={confirmDeleteOpen}
				title="Delete this blog post?"
				description={
					postQuery.data
						? `Permanently delete "${postQuery.data.title}"? This action cannot be undone.`
						: ''
				}
				confirmLabel="Delete Post"
				cancelLabel="Cancel"
				variant="danger"
				loading={deleteMutation.isPending}
				onClose={() => setConfirmDeleteOpen(false)}
				onConfirm={() => void handleConfirmDelete()}
			/>
		</div>
	);
}
