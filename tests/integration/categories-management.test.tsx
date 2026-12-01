import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CategoriesManager } from '@/components/Feature/Categories/CategoriesManager/CategoriesManager';
import { ApiClientError } from '@/services/api/api-error';
import { categoriesService } from '@/services/api/categories.service';
import { dashboardService } from '@/services/api/dashboard.service';
import { mediaService } from '@/services/api/media.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { CategoryRecord } from '@/types/dashboard.types';
import type { SubcategoryRecord } from '@/types/product.types';

const MOCK_CATEGORIES: CategoryRecord[] = [
	{
		id: 'cat-guitars',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars',
		isActive: true,
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-05T00:00:00.000Z',
	},
	{
		id: 'cat-empty',
		name: 'Accessories',
		slug: 'accessories',
		description: 'Cables, picks, and straps',
		isActive: true,
		createdAt: '2026-11-01T00:00:00.000Z',
		updatedAt: '2026-11-01T00:00:00.000Z',
	},
];

const MOCK_SUBCATEGORIES: SubcategoryRecord[] = [
	{
		id: 'sub-electric',
		name: 'Electric Guitars',
		slug: 'electric-guitars',
		categoryId: 'cat-guitars',
		description: 'Solid-body electric guitars',
		isActive: true,
	},
	{
		id: 'sub-acoustic',
		name: 'Acoustic Guitars',
		slug: 'acoustic-guitars',
		categoryId: 'cat-guitars',
		description: 'Steel and nylon string guitars',
		isActive: true,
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

describe('Categories & Subcategories Management Integration', () => {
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

		vi.spyOn(categoriesService, 'listCategories').mockResolvedValue(
			MOCK_CATEGORIES,
		);
		vi.spyOn(categoriesService, 'listAllSubcategories').mockResolvedValue(
			MOCK_SUBCATEGORIES,
		);
		vi.spyOn(dashboardService, 'getProducts').mockResolvedValue({
			data: [
				{
					id: 'prod-1',
					name: 'Fender Strat',
					slug: 'fender-strat',
					price: 1100,
					stock: 4,
					images: [],
					categoryId: 'cat-guitars',
					subcategoryId: 'sub-electric',
					rating: 5,
					reviewCount: 2,
					isFeatured: true,
					isActive: true,
					createdAt: '2026-11-01T00:00:00.000Z',
					updatedAt: '2026-11-01T00:00:00.000Z',
				},
			],
			meta: {
				page: 1,
				limit: 100,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
	});

	it('renders categories hierarchy, expands all, views details, creates category with duplicate validation, and deletes empty category', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		const createCatSpy = vi
			.spyOn(categoriesService, 'createCategory')
			.mockResolvedValue({
				id: 'cat-drums',
				name: 'Drums',
				slug: 'drums',
				isActive: true,
				createdAt: '2026-12-01T00:00:00.000Z',
				updatedAt: '2026-12-01T00:00:00.000Z',
			});
		const deleteCatSpy = vi
			.spyOn(categoriesService, 'deleteCategory')
			.mockResolvedValue({ message: 'Deleted' });

		render(
			<QueryClientProvider client={queryClient}>
				<CategoriesManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(screen.getByText('/guitars')).toBeInTheDocument();
			expect(screen.getByText('/accessories')).toBeInTheDocument();
		});

		// Expand all accordion items
		const expandAllBtn = screen.getByRole('button', {
			name: /Expand all/i,
		});
		await user.click(expandAllBtn);
		expect(
			screen.getByRole('button', { name: /Collapse all/i }),
		).toHaveAttribute('aria-expanded', 'true');

		// Open Category Detail modal
		await user.click(
			screen.getByRole('button', { name: /View Guitars details/i }),
		);
		expect(
			screen.getByText(/Assigned Subcategories \(2\)/i),
		).toBeInTheDocument();
		await user.click(
			screen.getAllByRole('button', { name: 'Close dialog' })[0]!,
		);

		// Create Category: first test duplicate-slug rejection
		await user.click(screen.getByRole('button', { name: /New Category/i }));
		const nameInput = screen.getByLabelText(/^Category Name/i);
		await user.type(nameInput, 'Guitars');
		await user.click(
			screen.getByRole('button', { name: 'Create Category' }),
		);
		expect(
			await screen.findByText(/already exists/i),
		).toBeInTheDocument();
		expect(createCatSpy).not.toHaveBeenCalled();

		// Submit unique category name
		await user.clear(nameInput);
		await user.type(nameInput, 'Drums');
		await user.click(
			screen.getByRole('button', { name: 'Create Category' }),
		);
		await waitFor(() => {
			expect(createCatSpy).toHaveBeenCalledWith(
				expect.objectContaining({ name: 'Drums', isActive: true }),
			);
		});

		// Delete empty category Accessories succeeds
		await user.click(
			screen.getByRole('button', { name: /Delete Accessories/i }),
		);
		await user.click(
			screen.getByRole('button', { name: 'Delete Category' }),
		);
		await waitFor(() => {
			expect(deleteCatSpy).toHaveBeenCalledWith('cat-empty');
		});
	});

	it('blocks deleting categories or subcategories with dependencies and supports subcategory CRUD/reassignment', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		const deleteCatSpy = vi.spyOn(categoriesService, 'deleteCategory');
		const deleteSubSpy = vi
			.spyOn(categoriesService, 'deleteSubcategory')
			.mockResolvedValue({ message: 'Deleted' });
		const createSubSpy = vi
			.spyOn(categoriesService, 'createSubcategory')
			.mockResolvedValue({
				id: 'sub-bass',
				name: 'Bass Guitars',
				slug: 'bass-guitars',
				categoryId: 'cat-guitars',
				isActive: true,
			});
		const updateSubSpy = vi
			.spyOn(categoriesService, 'updateSubcategory')
			.mockResolvedValue({
				...MOCK_SUBCATEGORIES[1]!,
				categoryId: 'cat-empty',
			});

		render(
			<QueryClientProvider client={queryClient}>
				<CategoriesManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(screen.getByText('/guitars')).toBeInTheDocument();
		});

		await user.click(screen.getByRole('button', { name: /Expand all/i }));

		// Attempting to delete Guitars (has 2 subcategories & 1 product) is proactively blocked
		await user.click(
			screen.getByRole('button', { name: /Delete Guitars/i }),
		);
		expect(
			screen.getByText(/Cannot delete category/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/still has 2 subcategories/i),
		).toBeInTheDocument();
		expect(screen.getByText(/assigned to 1 product/i)).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Understood' }));
		expect(deleteCatSpy).not.toHaveBeenCalled();

		// Attempting to delete Electric Guitars subcategory (has 1 product) is blocked
		await user.click(
			screen.getByRole('button', {
				name: /Delete subcategory Electric Guitars/i,
			}),
		);
		expect(
			screen.getByText(/Cannot delete subcategory/i),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Understood' }));
		expect(deleteSubSpy).not.toHaveBeenCalled();

		// Deleting Acoustic Guitars (0 products) is allowed
		await user.click(
			screen.getByRole('button', {
				name: /Delete subcategory Acoustic Guitars/i,
			}),
		);
		await user.click(
			screen.getByRole('button', { name: 'Delete Subcategory' }),
		);
		await waitFor(() => {
			expect(deleteSubSpy).toHaveBeenCalledWith('sub-acoustic');
		});

		// Create new subcategory under Guitars
		await user.click(
			screen.getByRole('button', {
				name: /Add subcategory to Guitars/i,
			}),
		);
		await user.type(
			screen.getByLabelText(/Subcategory Name/i),
			'Bass Guitars',
		);
		await user.click(
			screen.getByRole('button', { name: 'Create Subcategory' }),
		);
		await waitFor(() => {
			expect(createSubSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					name: 'Bass Guitars',
					categoryId: 'cat-guitars',
				}),
			);
		});

		// Edit Acoustic Guitars subcategory and reassign parent category
		await user.click(
			screen.getByRole('button', {
				name: /Edit subcategory Acoustic Guitars/i,
			}),
		);
		await user.selectOptions(
			screen.getByLabelText(/Parent Category/i),
			'cat-empty',
		);
		await user.click(
			screen.getByRole('button', { name: 'Save Subcategory' }),
		);
		await waitFor(() => {
			expect(updateSubSpy).toHaveBeenCalledWith(
				'sub-acoustic',
				expect.objectContaining({ categoryId: 'cat-empty' }),
			);
		});
	});

	it('supports search/status/sort filters, category editing with image upload, and error/empty states', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		const updateCatSpy = vi
			.spyOn(categoriesService, 'updateCategory')
			.mockResolvedValue({
				...MOCK_CATEGORIES[0]!,
				name: 'Guitars Pro',
				image: 'https://res.cloudinary.com/armoniq/image/upload/v1/guitars.webp',
			});
		vi.spyOn(mediaService, 'uploadImage').mockResolvedValue({
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/guitars.webp',
			publicId: 'armoniq/general/guitars',
			order: 0,
		});

		render(
			<QueryClientProvider client={queryClient}>
				<CategoriesManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(screen.getByText('/guitars')).toBeInTheDocument();
		});

		// Search, filter, sort, and reset
		await user.type(screen.getByLabelText(/Search categories/i), 'no-match');
		expect(
			screen.getByText(/No categories match your filters/i),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /Reset/i }));

		await user.selectOptions(
			screen.getByLabelText(/Sort categories by/i),
			'products',
		);
		await user.click(
			screen.getByRole('button', { name: /Sort descending/i }),
		);

		// Edit Guitars category
		await user.click(screen.getByRole('button', { name: /Expand all/i }));
		await user.click(screen.getByRole('button', { name: /Edit Guitars/i }));
		const nameInput = screen.getByLabelText(/^Category Name/i);
		await user.clear(nameInput);
		await user.type(nameInput, 'Guitars Pro');

		const uploadInput = screen.getByLabelText(/Upload category image/i);
		const file = new File(['img'], 'guitars.webp', { type: 'image/webp' });
		await user.upload(uploadInput, file);

		await user.click(screen.getByRole('button', { name: 'Save Category' }));
		await waitFor(() => {
			expect(updateCatSpy).toHaveBeenCalledWith(
				'cat-guitars',
				expect.objectContaining({
					name: 'Guitars Pro',
					image: 'https://res.cloudinary.com/armoniq/image/upload/v1/guitars.webp',
				}),
			);
		});

		// Verify API error state in a fresh render
		const errorClient = createTestClient();
		vi.spyOn(categoriesService, 'listCategories').mockRejectedValueOnce(
			new ApiClientError({ message: 'Backend down', statusCode: 500 }),
		);
		render(
			<QueryClientProvider client={errorClient}>
				<CategoriesManager />
			</QueryClientProvider>,
		);
		expect(
			await screen.findByText(/Unable to load categories/i),
		).toBeInTheDocument();
	});
});
