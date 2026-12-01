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
			page.getByRole('heading', { name: /Gross Revenue|Order Overview/i }).first(),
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

		await expect(page.getByRole('alert')).toContainText(
			/Invalid email or password/i,
		);
	});

	test('redirects non-admin CLIENT accounts to the dedicated 403 Unauthorized page', async ({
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
		await expect(page).toHaveURL(/\/unauthorized/);
		await expect(
			page.getByRole('heading', { name: /Access Restricted/i }),
		).toBeVisible();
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
