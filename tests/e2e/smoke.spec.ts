import { expect, test } from '@playwright/test';

test.describe('Armoniq Admin — Authentication & Access Control Flows', () => {
	test('renders the Admin Login page with accessible form controls, password toggle, and deferred validation', async ({
		page,
	}) => {
		await page.goto('/login');

		await expect(
			page.getByRole('heading', { name: /Sign in to Console/i }),
		).toBeVisible();

		const emailInput = page.getByLabel(/Email address/i);
		const passwordInput = page.getByLabel(/^Password$/i);
		const submitBtn = page.getByRole('button', { name: 'Sign In' });

		await expect(emailInput).toBeVisible();
		await expect(passwordInput).toBeVisible();
		await expect(submitBtn).toBeVisible();

		// Toggle password visibility
		await page.getByRole('button', { name: /Show password/i }).click();
		await expect(passwordInput).toHaveAttribute('type', 'text');

		// Submit empty form shows validation errors
		await submitBtn.click();
		await expect(
			page.getByText(/Please enter your email address/i),
		).toBeVisible();
		await expect(
			page.getByText(/Please enter your password/i),
		).toBeVisible();
	});

	test('displays session expiration notice when redirected with reason=expired', async ({
		page,
	}) => {
		await page.goto('/login?reason=expired');

		await expect(
			page.getByText(/Your session expired for security reasons/i),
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
