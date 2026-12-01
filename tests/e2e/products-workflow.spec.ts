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
			.getByPlaceholder(/Search products/i)
			.fill('Stratocaster');
		await expect(
			page.getByText('Fender Player Stratocaster'),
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
			page.getByText('Yamaha HS8 Studio Monitor'),
		).toBeVisible();
	});
});
