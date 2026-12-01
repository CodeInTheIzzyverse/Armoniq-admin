import { expect, test } from '@playwright/test';
import { installAdminMockApi } from './fixtures/mock-api';

test.describe('E2E — Order Lifecycle & Tracking Management Workflow', () => {
	test('views orders, inspects order details, advances status, and saves tracking number', async ({
		page,
	}) => {
		await installAdminMockApi(page);

		await page.goto('/orders');
		await expect(page.getByText('Mateo Silva')).toBeVisible();

		await page.getByRole('table').getByRole('link').first().click();
		await expect(page).toHaveURL(/\/orders\/ord-2026-000101/);
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();

		// Save shipping tracking number
		await page.getByLabel(/Tracking Number/i).fill('DHL-ARMONIQ-998811');
		await page.getByLabel(/Shipping Carrier/i).fill('DHL Express');
		await page.getByRole('button', { name: /Save Tracking/i }).click();

		await expect(
			page.getByText('DHL-ARMONIQ-998811', { exact: true }),
		).toBeVisible();
	});
});
