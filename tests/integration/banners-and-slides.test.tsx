import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BannersManager } from '@/components/Feature/Banners/BannersManager/BannersManager';
import { SlidesManager } from '@/components/Feature/Slides/SlidesManager/SlidesManager';
import { ApiClientError } from '@/services/api/api-error';
import { bannersService } from '@/services/api/banners.service';
import { mediaService } from '@/services/api/media.service';
import { slidesService } from '@/services/api/slides.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { BannerRecord, SlideRecord } from '@/types/marketing.types';

const MOCK_BANNERS: BannerRecord[] = [
	{
		id: 'b1',
		title: 'Black Friday Guitars',
		description: 'Up to 35% off',
		image: 'https://res.cloudinary.com/armoniq/image/upload/v1/b1.webp',
		link: '/products?category=guitars',
		position: 0,
		isActive: true,
		createdAt: '2026-11-01T00:00:00.000Z',
		updatedAt: '2026-11-01T00:00:00.000Z',
	},
	{
		id: 'b2',
		title: 'Winter Studio Promo',
		description: 'Pro microphones bundle',
		image: 'https://res.cloudinary.com/armoniq/image/upload/v1/b2.webp',
		link: '/products',
		position: 1,
		isActive: false,
		createdAt: '2026-11-10T00:00:00.000Z',
		updatedAt: '2026-11-10T00:00:00.000Z',
	},
];

const MOCK_SLIDES: SlideRecord[] = [
	{
		id: 's1',
		title: 'Craft Your Sound',
		description: 'Hand-picked Fender & Gibson models',
		image: 'https://res.cloudinary.com/armoniq/image/upload/v1/s1.webp',
		ctaText: 'Explore Collection',
		ctaLink: '/products?category=guitars',
		order: 0,
		isActive: true,
		createdAt: '2026-11-01T00:00:00.000Z',
		updatedAt: '2026-11-01T00:00:00.000Z',
	},
	{
		id: 's2',
		title: 'Studio Monitors Series',
		description: 'Reference clarity for mixing',
		image: 'https://res.cloudinary.com/armoniq/image/upload/v1/s2.webp',
		ctaText: 'View Monitors',
		ctaLink: '/products?category=studio',
		order: 1,
		isActive: false,
		createdAt: '2026-11-05T00:00:00.000Z',
		updatedAt: '2026-11-05T00:00:00.000Z',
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

describe('Banners & Slides Management Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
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

	it('manages banners CRUD, image upload, filtering, reordering, and deletion', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		vi.spyOn(bannersService, 'list').mockResolvedValue({
			data: MOCK_BANNERS,
			meta: {
				page: 1,
				limit: 100,
				total: 2,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		const createSpy = vi
			.spyOn(bannersService, 'create')
			.mockResolvedValue({
				...MOCK_BANNERS[0]!,
				id: 'b3',
				title: 'New Year Sale',
				position: 2,
			});
		const updateSpy = vi
			.spyOn(bannersService, 'update')
			.mockResolvedValue(MOCK_BANNERS[0]!);
		const deleteSpy = vi
			.spyOn(bannersService, 'remove')
			.mockResolvedValue(undefined);
		vi.spyOn(mediaService, 'uploadImage').mockResolvedValue({
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/new-banner.webp',
			publicId: 'armoniq/banners/new-banner',
			order: 0,
		});

		render(
			<QueryClientProvider client={queryClient}>
				<BannersManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(
				screen.getByText('Black Friday Guitars'),
			).toBeInTheDocument();
		});

		// Reorder: Move first banner down updates positions on API
		await user.click(
			screen.getByRole('button', {
				name: 'Move Black Friday Guitars down',
			}),
		);
		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith('b2', { position: 0 });
			expect(updateSpy).toHaveBeenCalledWith('b1', { position: 1 });
		});

		// Filter & Reset
		await user.selectOptions(
			screen.getByLabelText(/Filter banners by status/i),
			'active',
		);
		expect(
			screen.getByText(/Clear search and status filters to drag/i),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /Reset/i }));

		// Create new banner with image upload
		await user.click(screen.getByRole('button', { name: /New Banner/i }));
		await user.type(
			screen.getByLabelText(/Banner Title/i),
			'New Year Sale',
		);
		const fileInput = screen.getByLabelText(/Upload banner image/i);
		await user.upload(
			fileInput,
			new File(['bytes'], 'banner.webp', { type: 'image/webp' }),
		);
		await user.click(screen.getByRole('button', { name: 'Create Banner' }));

		await waitFor(() => {
			expect(createSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					title: 'New Year Sale',
					image: 'https://res.cloudinary.com/armoniq/image/upload/v1/new-banner.webp',
				}),
			);
		});

		// Delete banner with confirmation
		await user.click(
			screen.getByRole('button', {
				name: /Delete banner Winter Studio Promo/i,
			}),
		);
		await user.click(screen.getByRole('button', { name: 'Delete Banner' }));
		await waitFor(() => {
			expect(deleteSpy).toHaveBeenCalledWith('b2');
		});

		// Edit banner & toggle active
		await user.click(
			screen.getByRole('button', {
				name: /Edit banner Black Friday Guitars/i,
			}),
		);
		await user.click(screen.getByRole('button', { name: 'Save Banner' }));
		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith(
				'b1',
				expect.objectContaining({ title: 'Black Friday Guitars' }),
			);
		});

		await user.click(screen.getByRole('button', { name: 'Deactivate' }));
		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith('b1', { isActive: false });
		});

		// Verify Banner API error & empty states
		const errBannerClient = createTestClient();
		vi.spyOn(bannersService, 'list').mockRejectedValueOnce(
			new ApiClientError({ message: 'Failed', statusCode: 500 }),
		);
		const { unmount: unmountErr } = render(
			<QueryClientProvider client={errBannerClient}>
				<BannersManager />
			</QueryClientProvider>,
		);
		expect(
			await screen.findByText(/Unable to load banners/i),
		).toBeInTheDocument();
		unmountErr();
	}, 15_000);

	it(
		'manages homepage slides CRUD, CTA validation, reordering, deletion, and error state',
		async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		vi.spyOn(slidesService, 'list').mockResolvedValue({
			data: MOCK_SLIDES,
			meta: {
				page: 1,
				limit: 100,
				total: 2,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		const createSpy = vi
			.spyOn(slidesService, 'create')
			.mockResolvedValue({
				...MOCK_SLIDES[0]!,
				id: 's3',
				title: 'Acoustic Legends',
			});
		const updateSpy = vi
			.spyOn(slidesService, 'update')
			.mockResolvedValue(MOCK_SLIDES[0]!);
		const deleteSpy = vi
			.spyOn(slidesService, 'remove')
			.mockResolvedValue(undefined);

		render(
			<QueryClientProvider client={queryClient}>
				<SlidesManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(screen.getByText('Craft Your Sound')).toBeInTheDocument();
		});

		// Reorder: Move second slide up persists order via PATCH
		await user.click(
			screen.getByRole('button', {
				name: 'Move Studio Monitors Series up',
			}),
		);
		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith('s2', { order: 0 });
			expect(updateSpy).toHaveBeenCalledWith('s1', { order: 1 });
		});

		// Create Slide with CTA configuration
		await user.click(screen.getByRole('button', { name: /New Slide/i }));
		await user.type(
			screen.getByLabelText(/Slide Headline/i),
			'Acoustic Legends',
		);
		await user.type(
			screen.getByLabelText(/Hero Media Image/i),
			'https://res.cloudinary.com/armoniq/image/upload/v1/acoustic.webp',
		);
		await user.type(
			screen.getByLabelText(/CTA Button Label/i),
			'Browse Acoustics',
		);
		await user.type(
			screen.getByLabelText(/CTA Button Link/i),
			'/products?category=acoustics',
		);
		await user.click(screen.getByRole('button', { name: 'Create Slide' }));

		await waitFor(() => {
			expect(createSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					title: 'Acoustic Legends',
					ctaText: 'Browse Acoustics',
					ctaLink: '/products?category=acoustics',
				}),
			);
		});

		// Edit slide, upload image, filter & toggle active
		vi.spyOn(mediaService, 'uploadImage').mockResolvedValueOnce({
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/slide-up.webp',
			publicId: 'armoniq/slides/slide-up',
			order: 0,
		});
		await user.click(
			screen.getByRole('button', {
				name: /Edit slide Craft Your Sound/i,
			}),
		);
		await user.upload(
			screen.getByLabelText(/Upload slide image/i),
			new File(['img'], 'hero.webp', { type: 'image/webp' }),
		);
		await user.click(screen.getByRole('button', { name: 'Save Slide' }));
		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith(
				's1',
				expect.objectContaining({
					image: 'https://res.cloudinary.com/armoniq/image/upload/v1/slide-up.webp',
				}),
			);
		});

		await user.click(screen.getByRole('button', { name: 'Deactivate' }));
		await user.selectOptions(
			screen.getByLabelText(/Filter slides by status/i),
			'inactive',
		);
		await user.click(screen.getByRole('button', { name: /Reset/i }));

		// Delete slide with confirmation
		await user.click(
			screen.getByRole('button', {
				name: /Delete slide Studio Monitors Series/i,
			}),
		);
		await user.click(screen.getByRole('button', { name: 'Delete Slide' }));
		await waitFor(() => {
			expect(deleteSpy).toHaveBeenCalledWith('s2');
		});

		// Verify API error state in fresh render
		const errClient = createTestClient();
		vi.spyOn(slidesService, 'list').mockRejectedValueOnce(
			new ApiClientError({ message: 'Server error', statusCode: 500 }),
		);
		render(
			<QueryClientProvider client={errClient}>
				<SlidesManager />
			</QueryClientProvider>,
		);
		expect(
			await screen.findByText(/Unable to load homepage slides/i),
		).toBeInTheDocument();
		},
		15_000,
	);

	it(
		'handles empty states, scheduled/expired banner badges, search filtering, and upload failures',
		async () => {
			const user = userEvent.setup();

			// Empty banners & upload failure
			const emptyBannerClient = createTestClient();
			vi.spyOn(bannersService, 'list').mockResolvedValueOnce({
				data: [],
				meta: {
					page: 1,
					limit: 100,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			vi.spyOn(mediaService, 'uploadImage').mockRejectedValueOnce(
				new ApiClientError({
					message: 'Cloudinary unreachable',
					statusCode: 503,
				}),
			);
			const { unmount: unmountEmptyB } = render(
				<QueryClientProvider client={emptyBannerClient}>
					<BannersManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/No promotional banners yet/i),
			).toBeInTheDocument();
			await user.click(
				screen.getByRole('button', { name: /New Banner/i }),
			);
			await user.upload(
				screen.getByLabelText(/Upload banner image/i),
				new File(['x'], 'bad.webp', { type: 'image/webp' }),
			);
			expect(
				await screen.findByText(/Cloudinary unreachable/i),
			).toBeInTheDocument();
			await user.click(screen.getByRole('button', { name: 'Cancel' }));
			unmountEmptyB();

			// Scheduled & expired banners + non-matching search
			const scheduledClient = createTestClient();
			vi.spyOn(bannersService, 'list').mockResolvedValueOnce({
				data: [
					{
						...MOCK_BANNERS[0]!,
						id: 'b-sched',
						title: 'Future Launch',
						startAt: '2099-01-01T00:00:00.000Z',
					},
					{
						...MOCK_BANNERS[0]!,
						id: 'b-exp',
						title: 'Old Sale',
						endAt: '2020-01-01T00:00:00.000Z',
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
			const { unmount: unmountSched } = render(
				<QueryClientProvider client={scheduledClient}>
					<BannersManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText('Future Launch'),
			).toBeInTheDocument();
			expect(screen.getByText('Expired')).toBeInTheDocument();
			await user.type(
				screen.getByLabelText(/Search banners/i),
				'zzznomatch',
			);
			expect(
				screen.getByText(/No banners match your filters/i),
			).toBeInTheDocument();
			unmountSched();

			// Empty slides & upload failure
			const emptySlideClient = createTestClient();
			vi.spyOn(slidesService, 'list').mockResolvedValueOnce({
				data: [],
				meta: {
					page: 1,
					limit: 100,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			vi.spyOn(mediaService, 'uploadImage').mockRejectedValueOnce(
				new Error('Slide upload rejected'),
			);
			render(
				<QueryClientProvider client={emptySlideClient}>
					<SlidesManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/No homepage slides yet/i),
			).toBeInTheDocument();
			await user.click(
				screen.getByRole('button', { name: /New Slide/i }),
			);
			await user.upload(
				screen.getByLabelText(/Upload slide image/i),
				new File(['x'], 'bad.webp', { type: 'image/webp' }),
			);
			expect(
				await screen.findByText(/Image upload failed/i),
			).toBeInTheDocument();
		},
		15_000,
	);
});
