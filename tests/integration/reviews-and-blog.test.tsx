import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BlogManager } from '@/components/Feature/Blog/BlogManager/BlogManager';
import { BlogPostEditorView } from '@/components/Feature/Blog/BlogPostEditorView/BlogPostEditorView';
import { ReviewsManager } from '@/components/Feature/Reviews/ReviewsManager/ReviewsManager';
import { ApiClientError } from '@/services/api/api-error';
import { blogService } from '@/services/api/blog.service';
import { mediaService } from '@/services/api/media.service';
import { productsService } from '@/services/api/products.service';
import { reviewsService } from '@/services/api/reviews.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { BlogPostRecord } from '@/types/blog.types';
import type { AdminReviewRecord } from '@/types/review.types';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: pushMock }),
}));

const MOCK_REVIEWS: AdminReviewRecord[] = [
	{
		id: 'rev-1',
		userId: 'u1',
		productId: 'p1',
		productName: 'Fender Jazzmaster',
		rating: 5,
		title: 'Incredible warmth and sustain',
		comment: 'Arrived tuned and spotless.',
		isApproved: true,
		author: { id: 'u1', firstName: 'Valeria', lastName: 'Cano' },
		createdAt: '2026-11-15T12:00:00.000Z',
		updatedAt: '2026-11-15T12:00:00.000Z',
	},
	{
		id: 'rev-2',
		userId: 'u2',
		productId: 'p2',
		productName: 'Korg Minilogue XD',
		rating: 1,
		title: 'Off-topic spam review',
		comment: 'Visit spam link now.',
		isApproved: false,
		author: { id: 'u2', firstName: 'Spam', lastName: 'Bot' },
		createdAt: '2026-11-25T12:00:00.000Z',
		updatedAt: '2026-11-25T12:00:00.000Z',
	},
];

const MOCK_BLOG_POSTS: BlogPostRecord[] = [
	{
		id: 'post-1',
		authorId: 'admin-1',
		author: {
			id: 'admin-1',
			firstName: 'Isabella',
			lastName: 'Bedoya',
			email: 'admin@armoniq.com',
		},
		title: 'Tube vs Solid-State Amplifiers',
		slug: 'tube-vs-solid-state-amplifiers',
		excerpt: 'Understanding tone circuits and headroom.',
		content:
			'# Tube Amps\n\nWarm harmonic saturation remains iconic for guitarists.',
		coverImage: 'https://res.cloudinary.com/armoniq/image/upload/v1/amp.webp',
		status: 'PUBLISHED',
		tags: ['Amplifiers', 'Tone'],
		metaTitle: 'Tube vs Solid State | Armoniq',
		metaDescription: 'Compare tube and solid-state guitar amps.',
		publishedAt: '2026-11-10T10:00:00.000Z',
		createdAt: '2026-11-09T10:00:00.000Z',
		updatedAt: '2026-11-10T10:00:00.000Z',
	},
	{
		id: 'post-2',
		authorId: 'admin-1',
		title: 'Acoustic Guitar Care Checklist',
		slug: 'acoustic-guitar-care-checklist',
		excerpt: 'Humidity and string care tips.',
		content:
			'Keep your solid-top acoustic guitar between 45% and 55% relative humidity.',
		status: 'DRAFT',
		tags: ['Acoustics'],
		createdAt: '2026-11-22T10:00:00.000Z',
		updatedAt: '2026-11-22T10:00:00.000Z',
	},
];

function createTestClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
}

describe('Reviews Moderation & Blog CMS Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		pushMock.mockReset();
		useAuthStore.setState({
			user: {
				id: 'admin-1',
				firstName: 'Isabella',
				lastName: 'Bedoya',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			status: 'authenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it(
		'lists, filters, moderates, and deletes customer reviews',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			vi.spyOn(productsService, 'list').mockResolvedValue({
				data: [
					{
						id: 'p1',
						name: 'Fender Jazzmaster',
						slug: 'fender-jazzmaster',
						price: 1200,
						stock: 4,
						images: [],
						categoryId: 'c1',
						rating: 5,
						reviewCount: 1,
						isFeatured: true,
						isActive: true,
						createdAt: '',
						updatedAt: '',
					},
					{
						id: 'p2',
						name: 'Korg Minilogue XD',
						slug: 'korg-minilogue-xd',
						price: 650,
						stock: 3,
						images: [],
						categoryId: 'c2',
						rating: 1,
						reviewCount: 1,
						isFeatured: false,
						isActive: true,
						createdAt: '',
						updatedAt: '',
					},
				],
				meta: {
					page: 1,
					limit: 100,
					total: 2,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			vi.spyOn(reviewsService, 'listAllAdmin').mockResolvedValue(
				MOCK_REVIEWS,
			);
			const moderateSpy = vi
				.spyOn(reviewsService, 'moderate')
				.mockResolvedValue({
					...MOCK_REVIEWS[0]!,
					isApproved: false,
				});
			const deleteSpy = vi
				.spyOn(reviewsService, 'remove')
				.mockResolvedValue(undefined);

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<ReviewsManager />
				</QueryClientProvider>,
			);

			expect(
				await screen.findByText('Incredible warmth and sustain'),
			).toBeInTheDocument();
			expect(screen.getByText('Off-topic spam review')).toBeInTheDocument();

			// Filter by product, rating, customer, status
			await user.selectOptions(
				screen.getByLabelText(/^Product$/i),
				'p1',
			);
			await user.selectOptions(screen.getByLabelText(/^Rating$/i), '5');
			await user.selectOptions(
				screen.getByLabelText(/Moderation Status/i),
				'approved',
			);
			expect(
				screen.getByText('Incredible warmth and sustain'),
			).toBeInTheDocument();
			expect(
				screen.queryByText('Off-topic spam review'),
			).not.toBeInTheDocument();

			await user.click(screen.getByRole('button', { name: /Reset/i }));

			// Moderate: Hide first review
			await user.click(
				screen.getByRole('button', { name: 'Hide Review' }),
			);
			await waitFor(() => {
				expect(moderateSpy).toHaveBeenCalledWith('rev-1', false);
			});

			// Delete spam review with confirmation
			await user.click(
				screen.getByRole('button', {
					name: /Delete review Off-topic spam review/i,
				}),
			);
			await user.click(
				screen.getByRole('button', { name: 'Delete Review' }),
			);
			await waitFor(() => {
				expect(deleteSpy).toHaveBeenCalledWith('rev-2');
			});
			unmount();

			// Error state
			const errClient = createTestClient();
			vi.spyOn(productsService, 'list').mockRejectedValueOnce(
				new ApiClientError({ message: 'Failed', statusCode: 500 }),
			);
			render(
				<QueryClientProvider client={errClient}>
					<ReviewsManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/Unable to load reviews/i),
			).toBeInTheDocument();
		},
		15_000,
	);

	it(
		'manages blog listing, publishing workflow transitions, cover media, and create/edit editor',
		async () => {
			const user = userEvent.setup();
			const listClient = createTestClient();

			vi.spyOn(blogService, 'listAdmin').mockResolvedValue({
				data: MOCK_BLOG_POSTS,
				meta: {
					page: 1,
					limit: 10,
					total: 2,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			const updateSpy = vi
				.spyOn(blogService, 'update')
				.mockResolvedValue({
					...MOCK_BLOG_POSTS[1]!,
					status: 'PUBLISHED',
				});
			const deleteSpy = vi
				.spyOn(blogService, 'remove')
				.mockResolvedValue(undefined);

			const { unmount: unmountList } = render(
				<QueryClientProvider client={listClient}>
					<BlogManager />
				</QueryClientProvider>,
			);

			expect(
				await screen.findByText('Tube vs Solid-State Amplifiers'),
			).toBeInTheDocument();
			expect(
				screen.getByText('Acoustic Guitar Care Checklist'),
			).toBeInTheDocument();

			// Publish draft post & Unpublish published post
			await user.click(screen.getByRole('button', { name: 'Publish' }));
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith('post-2', {
					status: 'PUBLISHED',
				});
			});

			await user.click(screen.getByRole('button', { name: 'Unpublish' }));
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith('post-1', {
					status: 'ARCHIVED',
				});
			});

			// Delete post with confirmation
			await user.click(
				screen.getByRole('button', {
					name: /Delete post Acoustic Guitar Care Checklist/i,
				}),
			);
			await user.click(
				screen.getByRole('button', { name: 'Delete Post' }),
			);
			await waitFor(() => {
				expect(deleteSpy).toHaveBeenCalledWith('post-2');
			});
			unmountList();

			// Create Blog Post Editor: auto-slug, Markdown preview, cover upload/replace/remove, tags, publish
			const createClient = createTestClient();
			const createSpy = vi
				.spyOn(blogService, 'create')
				.mockResolvedValue({
					...MOCK_BLOG_POSTS[0]!,
					id: 'post-new',
					title: 'Mastering Guitar Compression',
					slug: 'mastering-guitar-compression',
				});
			vi.spyOn(mediaService, 'uploadImage')
				.mockResolvedValueOnce({
					url: 'https://res.cloudinary.com/armoniq/image/upload/v1/cover-1.webp',
					publicId: 'armoniq/blog/cover-1',
					order: 0,
				})
				.mockResolvedValueOnce({
					url: 'https://res.cloudinary.com/armoniq/image/upload/v1/cover-2.webp',
					publicId: 'armoniq/blog/cover-2',
					order: 0,
				});
			const deleteMediaSpy = vi
				.spyOn(mediaService, 'deleteAsset')
				.mockResolvedValue({
					result: 'ok',
					publicId: 'armoniq/blog/cover-1',
				});

			const { unmount: unmountCreate } = render(
				<QueryClientProvider client={createClient}>
					<BlogPostEditorView mode="create" />
				</QueryClientProvider>,
			);

			await user.type(
				screen.getByLabelText(/Post Title/i),
				'Mastering Guitar Compression',
			);
			expect(screen.getByLabelText(/URL Slug/i)).toHaveValue(
				'mastering-guitar-compression',
			);

			// Insert Markdown heading & write body, then check Preview tab
			await user.click(screen.getByRole('button', { name: 'Heading' }));
			await user.type(
				screen.getByLabelText('Article Content'),
				'\n\nCompression evens out picking dynamics while adding sustain.',
			);
			await user.click(
				screen.getByRole('tab', { name: /Live Preview/i }),
			);
			expect(screen.getByText('Section Heading')).toBeInTheDocument();

			// Upload cover image, then replace it (cleans up previous publicId)
			const coverInput = screen.getByLabelText(/Upload blog cover image/i);
			await user.upload(
				coverInput,
				new File(['a'], 'c1.webp', { type: 'image/webp' }),
			);
			await user.upload(
				coverInput,
				new File(['b'], 'c2.webp', { type: 'image/webp' }),
			);
			await waitFor(() => {
				expect(deleteMediaSpy).toHaveBeenCalledWith(
					'armoniq/blog/cover-1',
				);
			});

			// Add & remove a tag
			await user.type(
				screen.getByLabelText(/Add blog tag/i),
				'Pedals{Enter}',
			);
			expect(screen.getByText('#Pedals')).toBeInTheDocument();

			// Publish new post
			await user.click(
				screen.getByRole('button', { name: 'Publish Post' }),
			);
			await waitFor(() => {
				expect(createSpy).toHaveBeenCalledWith(
					expect.objectContaining({
						title: 'Mastering Guitar Compression',
						slug: 'mastering-guitar-compression',
						coverImage:
							'https://res.cloudinary.com/armoniq/image/upload/v1/cover-2.webp',
						status: 'PUBLISHED',
						tags: ['Pedals'],
					}),
				);
			});
			expect(pushMock).toHaveBeenCalledWith('/blog');
			unmountCreate();

			// Edit mode hydrates post and synchronizes changes
			const editClient = createTestClient();
			vi.spyOn(blogService, 'getByIdOrSlug').mockResolvedValueOnce(
				MOCK_BLOG_POSTS[0]!,
			);
			render(
				<QueryClientProvider client={editClient}>
					<BlogPostEditorView mode="edit" postId="post-1" />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByDisplayValue(
					'Tube vs Solid-State Amplifiers',
				),
			).toBeInTheDocument();
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith(
					'post-1',
					expect.objectContaining({
						title: 'Tube vs Solid-State Amplifiers',
					}),
				);
			});
		},
		15_000,
	);
});
