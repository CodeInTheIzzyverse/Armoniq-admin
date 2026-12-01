import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductEditorView } from '@/components/Feature/Products/ProductEditorView/ProductEditorView';
import { ProductForm } from '@/components/Feature/Products/ProductForm/ProductForm';
import { ProductsManager } from '@/components/Feature/Products/ProductsManager/ProductsManager';
import { ApiClientError } from '@/services/api/api-error';
import { productsService } from '@/services/api/products.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { ProductDetail } from '@/types/product.types';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		push: mockPush,
		replace: vi.fn(),
	}),
	usePathname: () => '/products',
}));

const SAMPLE_PRODUCT: ProductDetail = {
	id: 'prod-1',
	name: 'Yamaha Revstar Standard',
	slug: 'yamaha-revstar-standard',
	description: 'Chambered mahogany electric guitar',
	price: 849.99,
	stock: 8,
	images: [
		{
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/revstar.webp',
			publicId: 'armoniq/products/revstar',
			alt: 'Yamaha Revstar',
			order: 0,
		},
	],
	categoryId: 'cat-guitars',
	subcategoryId: 'sub-electric',
	specifications: { Brand: 'Yamaha', Frets: '22' },
	rating: 4.9,
	reviewCount: 15,
	isFeatured: false,
	isActive: true,
	createdAt: '2026-11-25T00:00:00.000Z',
	updatedAt: '2026-11-25T00:00:00.000Z',
};

function createTestClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
}

describe('Products Management Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		mockPush.mockReset();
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

		vi.spyOn(productsService, 'getCategories').mockResolvedValue([
			{
				id: 'cat-guitars',
				name: 'Guitars',
				slug: 'guitars',
				isActive: true,
				createdAt: '2026-10-01T00:00:00.000Z',
				updatedAt: '2026-10-01T00:00:00.000Z',
			},
		]);
		vi.spyOn(
			productsService,
			'getSubcategoriesByCategory',
		).mockResolvedValue([
			{
				id: 'sub-electric',
				name: 'Electric Guitars',
				slug: 'electric-guitars',
				categoryId: 'cat-guitars',
				isActive: true,
			},
		]);
	});

	it('lists products, filters, sorts, toggles featured status, and deletes with confirmation', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		const listSpy = vi.spyOn(productsService, 'list').mockResolvedValue({
			data: [SAMPLE_PRODUCT],
			meta: {
				page: 1,
				limit: 10,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		const featuredSpy = vi
			.spyOn(productsService, 'setFeatured')
			.mockResolvedValue({ ...SAMPLE_PRODUCT, isFeatured: true });
		const removeSpy = vi
			.spyOn(productsService, 'remove')
			.mockResolvedValue({ message: 'Product deleted' });

		render(
			<QueryClientProvider client={queryClient}>
				<ProductsManager />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(
				screen.getByText('Yamaha Revstar Standard'),
			).toBeInTheDocument();
		});

		// Toggle featured status
		await user.click(
			screen.getByRole('button', {
				name: /Mark Yamaha Revstar Standard as featured/i,
			}),
		);
		await waitFor(() => {
			expect(featuredSpy).toHaveBeenCalledWith('prod-1', true);
		});

		// Sort by Price
		await user.click(screen.getByRole('button', { name: 'Price' }));
		await waitFor(() => {
			expect(listSpy).toHaveBeenLastCalledWith(
				expect.objectContaining({ sortBy: 'price', sortOrder: 'asc' }),
			);
		});

		// Filter by featured & reset
		await user.selectOptions(
			screen.getByLabelText(/Filter by featured collection/i),
			'featured',
		);
		await waitFor(() => {
			expect(listSpy).toHaveBeenLastCalledWith(
				expect.objectContaining({ isFeatured: true }),
			);
		});
		await user.click(screen.getByRole('button', { name: /Reset/i }));

		// Delete with confirmation dialog (permanent hard delete option)
		await user.click(
			screen.getByRole('button', {
				name: /Delete Yamaha Revstar Standard/i,
			}),
		);
		await user.click(screen.getByLabelText(/Permanently erase/i));
		await user.click(
			screen.getByRole('button', { name: 'Delete Permanently' }),
		);

		await waitFor(() => {
			expect(removeSpy).toHaveBeenCalledWith('prod-1', true);
		});
	});

	it('validates and creates a new product with specifications and navigates back to /products', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		const createSpy = vi
			.spyOn(productsService, 'create')
			.mockResolvedValue(SAMPLE_PRODUCT);

		render(
			<QueryClientProvider client={queryClient}>
				<ProductForm mode="create" />
			</QueryClientProvider>,
		);

		// Submit empty triggers validation errors
		await user.click(
			screen.getByRole('button', { name: /Create Product/i }),
		);
		expect(
			await screen.findByText(/Product name must be at least 2 characters/i),
		).toBeInTheDocument();
		expect(
			await screen.findByText(/Please select a category/i),
		).toBeInTheDocument();

		// Fill form fields
		await user.type(
			screen.getByLabelText(/Product Name/i),
			'Yamaha Revstar Standard',
		);
		const priceInput = screen.getByLabelText(/^Price/i);
		await user.clear(priceInput);
		await user.type(priceInput, '849.99');

		const stockInput = screen.getByLabelText(/Inventory Stock/i);
		await user.clear(stockInput);
		await user.type(stockInput, '8');

		await waitFor(() => {
			expect(
				screen.getByRole('option', { name: 'Guitars' }),
			).toBeInTheDocument();
		});
		await user.selectOptions(
			screen.getByLabelText(/^Category/i),
			'cat-guitars',
		);

		// Add specification row
		await user.click(screen.getByRole('button', { name: /Add Spec/i }));
		await user.type(screen.getByLabelText(/Specification key 1/i), 'Brand');
		await user.type(
			screen.getByLabelText(/Specification value 1/i),
			'Yamaha',
		);

		// Toggle Featured switch
		await user.click(screen.getByLabelText(/Featured Collection/i));

		await user.click(
			screen.getByRole('button', { name: /Create Product/i }),
		);

		await waitFor(() => {
			expect(createSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					name: 'Yamaha Revstar Standard',
					price: 849.99,
					stock: 8,
					categoryId: 'cat-guitars',
					isFeatured: true,
					specifications: { Brand: 'Yamaha' },
				}),
			);
			expect(mockPush).toHaveBeenCalledWith('/products');
		});
	});

	it('loads and updates an existing product in ProductEditorView', async () => {
		const user = userEvent.setup();
		const queryClient = createTestClient();

		vi.spyOn(productsService, 'getById').mockResolvedValue(SAMPLE_PRODUCT);
		const updateSpy = vi
			.spyOn(productsService, 'update')
			.mockResolvedValue({ ...SAMPLE_PRODUCT, price: 899 });

		render(
			<QueryClientProvider client={queryClient}>
				<ProductEditorView productId="prod-1" />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(
				screen.getByRole('heading', {
					name: /Edit: Yamaha Revstar Standard/i,
				}),
			).toBeInTheDocument();
		});

		const priceInput = screen.getByLabelText(/^Price/i);
		await user.clear(priceInput);
		await user.type(priceInput, '899');

		await user.click(screen.getByRole('button', { name: /Save Changes/i }));

		await waitFor(() => {
			expect(updateSpy).toHaveBeenCalledWith(
				'prod-1',
				expect.objectContaining({
					name: 'Yamaha Revstar Standard',
					price: 899,
				}),
			);
			expect(mockPush).toHaveBeenCalledWith('/products');
		});
	});

	it('handles ProductEditorView not-found error and Danger Zone deletion', async () => {
		const user = userEvent.setup();
		const errorClient = createTestClient();
		vi.spyOn(productsService, 'getById').mockRejectedValueOnce(
			new ApiClientError({ message: 'Not found', statusCode: 404 }),
		);

		const { unmount } = render(
			<QueryClientProvider client={errorClient}>
				<ProductEditorView productId="missing-id" />
			</QueryClientProvider>,
		);

		expect(
			await screen.findByText(/Product not found/i),
		).toBeInTheDocument();
		unmount();

		const deleteClient = createTestClient();
		vi.spyOn(productsService, 'getById').mockResolvedValue(SAMPLE_PRODUCT);
		const removeSpy = vi
			.spyOn(productsService, 'remove')
			.mockResolvedValue({ message: 'Archived' });

		render(
			<QueryClientProvider client={deleteClient}>
				<ProductEditorView productId="prod-1" />
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(
				screen.getByRole('button', { name: /Delete Product/i }),
			).toBeInTheDocument();
		});
		await user.click(
			screen.getByRole('button', { name: /Delete Product/i }),
		);
		await user.click(
			screen.getByRole('button', { name: 'Archive Product' }),
		);
		await waitFor(() => {
			expect(removeSpy).toHaveBeenCalledWith('prod-1', false);
			expect(mockPush).toHaveBeenCalledWith('/products');
		});
	});
});
