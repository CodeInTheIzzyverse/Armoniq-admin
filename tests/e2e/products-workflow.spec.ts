import { expect, test } from '@playwright/test';
import { installAdminMockApi } from './fixtures/mock-api';

test.describe('E2E — Product Management Workflow', () => {
	test('lists products, filters catalog, toggles featured status, and creates a new product', async ({
		page,
	}) => {
		await installAdminMockApi(page);

		await page.goto('/products');
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();
		await expect(page.getByText('Roland Juno-X Synthesizer')).toBeVisible();

		// Search catalog
		await page
			.getByRole('searchbox', { name: /Search products/i })
			.fill('Stratocaster');
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();

		// Toggle featured status on Fender Player Stratocaster
		await page
			.getByRole('button', {
				name: /Mark Fender Player Stratocaster as featured/i,
			})
			.click();
		await expect(
			page.getByRole('button', {
				name: /Remove Fender Player Stratocaster from featured/i,
			}),
		).toBeVisible();

		// Navigate to Create Product
		await page.getByRole('link', { name: /New Product/i }).click();
		await expect(page).toHaveURL(/\/products\/new/);

		await page.getByLabel(/Product Name/i).fill('Yamaha HS8 Studio Monitor');
		await page
			.getByLabel(/Description/i)
			.fill('Bi-amplified 8-inch nearfield studio reference monitor.');
		await page.getByLabel(/Price/i).fill('399');
		await page.getByLabel(/Stock/i).fill('12');
		await page.getByLabel(/^Category/i).selectOption('cat-keys');

		await page.getByRole('button', { name: /Create Product/i }).click();
		await expect(page).toHaveURL(/\/products$/);
		await expect(
			page.getByRole('link', {
				name: 'Yamaha HS8 Studio Monitor',
				exact: true,
			}),
		).toBeVisible();
	});
});
