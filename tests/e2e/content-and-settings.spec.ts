import { expect, test } from '@playwright/test';
import { installAdminMockApi } from './fixtures/mock-api';

test.describe('E2E — Content Management & Store Settings Workflows', () => {
	test('navigates categories, banners, slides, reviews moderation, blog, and updates store settings', async ({
		page,
	}) => {
		await installAdminMockApi(page);

		// Categories
		await page.goto('/categories');
		await expect(
			page
				.getByLabel('Category hierarchy')
				.getByText('Guitars', { exact: true }),
		).toBeVisible();

		// Banners & Slides
		await page.goto('/banners');
		await expect(page.getByText('Winter Studio Sale')).toBeVisible();

		await page.goto('/slides');
		await expect(page.getByText('Pro Analog Synths')).toBeVisible();

		// Reviews moderation
		await page.goto('/reviews');
		await expect(page.getByText('Studio ready tone')).toBeVisible();
		await page.getByRole('button', { name: /Hide Review/i }).click();
		await expect(
			page.getByRole('button', { name: /Approve Review/i }),
		).toBeVisible();

		// Blog listing
		await page.goto('/blog');
		await expect(
			page.getByText('Studio Monitor Placement Guide'),
		).toBeVisible();

		// Store Settings live preview + save
		await page.goto('/settings');
		const storeNameInput = page.getByLabel(/Store Name/i);
		await expect(storeNameInput).toHaveValue('Armoniq');
		await storeNameInput.fill('Armoniq Pro Audio');
		await page.getByRole('button', { name: /Save Settings/i }).click();
		await expect(
			page.getByText(/Armoniq Pro Audio/i).first(),
		).toBeVisible();
	});
});
