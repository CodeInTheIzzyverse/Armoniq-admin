import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductsTable } from '@/components/Feature/Products/ProductsTable/ProductsTable';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import { useAuthStore } from '@/store/auth.store';
import type { ProductDetail } from '@/types/product.types';

const SAMPLE_PRODUCTS: ProductDetail[] = [
	{
		id: 'p1',
		name: 'Fender Jazzmaster',
		slug: 'fender-jazzmaster',
		price: 1199,
		stock: 12,
		images: [
			{
				url: 'https://example.com/jazzmaster.webp',
				publicId: 'armoniq/products/jazzmaster',
				alt: 'Jazzmaster',
				order: 0,
			},
		],
		categoryId: 'cat-1',
		rating: 4.8,
		reviewCount: 9,
		isFeatured: true,
		isActive: true,
		createdAt: '2026-11-20T00:00:00.000Z',
		updatedAt: '2026-11-20T00:00:00.000Z',
	},
	{
		id: 'p2',
		name: 'Boss DS-1 Pedal',
		slug: 'boss-ds-1',
		price: 69,
		stock: 0,
		images: [],
		categoryId: 'cat-2',
		rating: 0,
		reviewCount: 0,
		isFeatured: false,
		isActive: false,
		createdAt: '2026-11-18T00:00:00.000Z',
		updatedAt: '2026-11-18T00:00:00.000Z',
	},
];

describe('ProductsTable and Milestone 4 UI Primitives', () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: {
				id: 'admin-1',
				firstName: 'Admin',
				lastName: 'User',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			status: 'authenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
	});

	it('renders ConfirmDialog, SwitchControl, and Pagination interactively', async () => {
		const user = userEvent.setup();
		const onConfirm = vi.fn();
		const onClose = vi.fn();
		const onSwitch = vi.fn();
		const onPageChange = vi.fn();

		render(
			<>
				<ConfirmDialog
					open
					title="Archive item?"
					description="This hides the product from buyers."
					confirmLabel="Archive"
					onConfirm={onConfirm}
					onClose={onClose}
				/>
				<SwitchControl
					label="Featured Collection"
					description="Show on homepage"
					checked={false}
					onChange={onSwitch}
				/>
				<Pagination
					page={4}
					totalPages={8}
					totalItems={78}
					limit={10}
					onPageChange={onPageChange}
				/>
			</>,
		);

		expect(
			screen.getByRole('heading', { name: 'Archive item?' }),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Archive' }));
		expect(onConfirm).toHaveBeenCalledTimes(1);
		await user.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(onClose).toHaveBeenCalledTimes(1);

		const toggle = screen.getByLabelText(/Featured Collection/i);
		expect(toggle).toHaveAttribute('switch', '');
		await user.click(toggle);
		expect(onSwitch).toHaveBeenCalledWith(true);

		expect(screen.getByText('31–40')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Next page' }));
		expect(onPageChange).toHaveBeenCalledWith(5);
		await user.click(screen.getByRole('button', { name: 'Previous page' }));
		expect(onPageChange).toHaveBeenCalledWith(3);
		await user.click(screen.getByRole('button', { name: '6' }));
		expect(onPageChange).toHaveBeenCalledWith(6);
	});

	it('renders ProductsTable with aria-sort semantics, stock badges, featured toggle, and delete trigger', async () => {
		const user = userEvent.setup();
		const onSort = vi.fn();
		const onToggleFeatured = vi.fn();
		const onRequestDelete = vi.fn();

		render(
			<ProductsTable
				products={SAMPLE_PRODUCTS}
				categoryNames={new Map([['cat-1', 'Guitars']])}
				sortBy="price"
				sortOrder="asc"
				sortAnnouncement="Sorted by Price, ascending"
				togglingFeaturedId={null}
				onSort={onSort}
				onToggleFeatured={onToggleFeatured}
				onRequestDelete={onRequestDelete}
			/>,
		);

		const priceBtn = screen.getByRole('button', { name: 'Price' });
		expect(priceBtn).toHaveAttribute('aria-description', 'Sortable');
		expect(priceBtn.closest('th')).toHaveAttribute(
			'aria-sort',
			'ascending',
		);
		expect(
			screen.getByRole('button', { name: 'Product' }).closest('th'),
		).not.toHaveAttribute('aria-sort');

		await user.click(priceBtn);
		expect(onSort).toHaveBeenCalledWith('price');

		expect(screen.getByText('12 in stock')).toBeInTheDocument();
		expect(screen.getByText('Out of stock')).toBeInTheDocument();
		expect(screen.getByText('Archived')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', {
				name: /Remove Fender Jazzmaster from featured/i,
			}),
		);
		expect(onToggleFeatured).toHaveBeenCalledWith(SAMPLE_PRODUCTS[0]);

		await user.click(
			screen.getByRole('button', { name: /Delete Boss DS-1 Pedal/i }),
		);
		expect(onRequestDelete).toHaveBeenCalledWith(SAMPLE_PRODUCTS[1]);
	});
});
