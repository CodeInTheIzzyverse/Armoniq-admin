import { expect, test } from '@playwright/test';

test.describe('Armoniq Admin — Milestone 1 Smoke Flows', () => {
	test('renders the Admin Login page with accessible form controls', async ({
		page,
	}) => {
		await page.goto('/login');

		await expect(
			page.getByRole('heading', { name: /Sign in to Console/i }),
		).toBeVisible();
		await expect(page.getByLabel(/Email address/i)).toBeVisible();
		await expect(page.getByLabel(/Password/i)).toBeVisible();
		await expect(
			page.getByRole('button', { name: /Sign in to Armoniq Admin/i }),
		).toBeVisible();
	});

	test('renders the dedicated 403 Access Restricted page', async ({ page }) => {
		await page.goto('/unauthorized');

		await expect(page.getByText(/HTTP 403/i)).toBeVisible();
		await expect(
			page.getByRole('heading', { name: /Access Restricted/i }),
		).toBeVisible();
		await expect(
			page.getByRole('link', { name: /Back to Admin Login/i }),
		).toBeVisible();
	});
});
