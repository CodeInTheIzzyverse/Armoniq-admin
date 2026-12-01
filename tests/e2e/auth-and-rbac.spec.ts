import { expect, test } from '@playwright/test';
import {
	createInitialMockApiState,
	installAdminMockApi,
} from './fixtures/mock-api';

test.describe('E2E — Authentication, Session Management & Route Protection', () => {
	test('authenticates an administrator and loads the protected dashboard', async ({
		page,
	}) => {
		await installAdminMockApi(
			page,
			createInitialMockApiState({ authenticated: false }),
		);

		await page.goto('/login');
		await page.getByLabel(/Email address/i).fill('admin@armoniq.com');
		await page.getByLabel(/^Password$/i).fill('ArmoniqAdmin2026!');
		await page.getByRole('button', { name: 'Sign In' }).click();

		await expect(page).toHaveURL(/\/dashboard/);
		await expect(
			page
				.getByRole('heading', { name: /Order Overview/i })
				.first(),
		).toBeVisible();
	});

	test('rejects invalid credentials with an accessible error alert', async ({
		page,
	}) => {
		await installAdminMockApi(
			page,
			createInitialMockApiState({ authenticated: false }),
		);

		await page.goto('/login');
		await page.getByLabel(/Email address/i).fill('admin@armoniq.com');
		await page.getByLabel(/^Password$/i).fill('wrong-password');
		await page.getByRole('button', { name: 'Sign In' }).click();

		await expect(page.locator('#login-api-error')).toContainText(
			/Invalid email or password/i,
		);
	});

	test('blocks non-admin CLIENT accounts on protected routes with the 403 Access Restricted view', async ({
		page,
	}) => {
		await installAdminMockApi(
			page,
			createInitialMockApiState({
				authenticated: true,
				userRole: 'CLIENT',
			}),
		);

		await page.goto('/dashboard');
		await expect(
			page.getByRole('heading', { name: /Access Restricted/i }),
		).toBeVisible();
		await expect(page.getByText(/HTTP 403/i)).toBeVisible();
	});

	test('redirects unauthenticated requests for protected routes back to /login', async ({
		page,
	}) => {
		await installAdminMockApi(
			page,
			createInitialMockApiState({ authenticated: false }),
		);

		await page.goto('/orders');
		await expect(page).toHaveURL(/\/login/);
	});
});
