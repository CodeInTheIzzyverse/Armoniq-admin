import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StoreSettingsManager } from '@/components/Feature/Settings/StoreSettingsManager/StoreSettingsManager';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import { settingsService } from '@/services/api/settings.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { StoreSettingsRecord } from '@/types/settings.types';

const INITIAL_SETTINGS: StoreSettingsRecord = {
	id: 'set-1',
	storeName: 'Armoniq',
	slogan: 'Premium Musical Instruments',
	description: 'Boutique instruments & studio audio.',
	isotipo: '',
	headerLogo: '',
	footerLogo: '',
	favicon: '',
	contact: {
		email: 'support@armoniq.com',
		phone: '+57 300 123 4567',
		address: 'Calle 100 #15-20, Bogotá',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniq',
	},
	currency: 'COP',
	createdAt: '2026-11-01T00:00:00.000Z',
	updatedAt: '2026-11-28T00:00:00.000Z',
};

function createTestClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
}

describe('Store Settings & Live Branding Preview Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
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
	});

	it(
		'updates store name, logos, contact/social info, live preview before saving, and persists changes',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			vi.spyOn(settingsService, 'get').mockResolvedValue(
				INITIAL_SETTINGS,
			);
			const updateSpy = vi
				.spyOn(settingsService, 'update')
				.mockImplementation(async (payload) => ({
					...INITIAL_SETTINGS,
					...payload,
					contact: {
						...INITIAL_SETTINGS.contact,
						...payload.contact,
					},
					socialLinks: {
						...INITIAL_SETTINGS.socialLinks,
						...payload.socialLinks,
					},
					updatedAt: new Date().toISOString(),
				}));

			vi.spyOn(mediaService, 'uploadImage')
				.mockResolvedValueOnce({
					url: 'https://res.cloudinary.com/armoniq/image/upload/v1/iso-1.png',
					publicId: 'armoniq/branding/iso-1',
					order: 0,
				})
				.mockResolvedValueOnce({
					url: 'https://res.cloudinary.com/armoniq/image/upload/v1/iso-2.png',
					publicId: 'armoniq/branding/iso-2',
					order: 0,
				});
			const deleteAssetSpy = vi
				.spyOn(mediaService, 'deleteAsset')
				.mockResolvedValue({
					result: 'ok',
					publicId: 'armoniq/branding/iso-1',
				});

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<StoreSettingsManager />
				</QueryClientProvider>,
			);

			const storeNameInput =
				await screen.findByLabelText(/Store Name/i);
			expect(storeNameInput).toHaveValue('Armoniq');
			expect(storeNameInput).toHaveAttribute('aria-invalid', 'false');

			// Edit store name & verify live branding preview updates BEFORE saving
			await user.clear(storeNameInput);
			await user.type(storeNameInput, 'Armoniq Boutique');
			expect(screen.getByText('Unsaved Changes')).toBeInTheDocument();
			expect(
				screen.getByRole('heading', { name: 'Armoniq Boutique' }),
			).toBeInTheDocument();

			// Toggle live preview surface to Dark mode, then back to Light
			await user.click(screen.getByRole('button', { name: 'Dark' }));
			expect(
				screen.getByRole('button', { name: 'Dark' }),
			).toHaveAttribute('aria-pressed', 'true');
			await user.click(screen.getByRole('button', { name: 'Light' }));

			// Test Discard restores original values, then re-enter new name
			await user.click(screen.getByRole('button', { name: 'Discard' }));
			expect(storeNameInput).toHaveValue('Armoniq');
			await user.clear(storeNameInput);
			await user.type(storeNameInput, 'Armoniq Boutique');

			// Switch to Logos & Brand Marks tab: upload + replace isotipo, paste header/footer logos, remove & upload failure
			await user.click(
				screen.getByRole('tab', { name: /Logos & Brand Marks/i }),
			);
			const isotipoFileInput = screen.getByLabelText(
				/Upload Isotipo \(Brand Mark\)/i,
			);
			await user.upload(
				isotipoFileInput,
				new File(['a'], 'iso1.png', { type: 'image/png' }),
			);
			await user.upload(
				isotipoFileInput,
				new File(['b'], 'iso2.png', { type: 'image/png' }),
			);
			await waitFor(() => {
				expect(deleteAssetSpy).toHaveBeenCalledWith(
					'armoniq/branding/iso-1',
				);
			});

			// Paste Header Logo and Footer Logo URLs so BrandingPreview renders actual logo img elements
			await user.type(
				screen.getByLabelText(/^Header Logo$/i),
				'https://res.cloudinary.com/armoniq/image/upload/v1/header.png',
			);
			await user.type(
				screen.getByLabelText(/^Footer Logo$/i),
				'https://res.cloudinary.com/armoniq/image/upload/v1/footer.png',
			);
			expect(
				screen.getByAltText('Armoniq Boutique header logo'),
			).toBeInTheDocument();
			expect(
				screen.getByAltText('Armoniq Boutique footer logo'),
			).toBeInTheDocument();

			// Remove & test upload failure on Favicon slot
			vi.spyOn(mediaService, 'uploadImage').mockRejectedValueOnce(
				new Error('Upload rejected'),
			);
			await user.upload(
				screen.getByLabelText(/Upload Favicon/i),
				new File(['bad'], 'fav.ico', { type: 'image/x-icon' }),
			);
			expect(
				await screen.findByText(/Could not upload favicon/i),
			).toBeInTheDocument();
			await user.click(
				screen.getByRole('button', { name: 'Remove Footer Logo' }),
			);

			// Switch to Contact & Social tab, test validation aria-invalid, then enter valid data
			await user.click(
				screen.getByRole('tab', { name: /Contact & Social/i }),
			);
			const emailInput = screen.getByLabelText(/Support Email/i);
			await user.clear(emailInput);
			await user.type(emailInput, 'not-an-email');
			await user.click(
				screen.getByRole('button', { name: 'Save Settings' }),
			);
			await waitFor(() => {
				expect(emailInput).toHaveAttribute('aria-invalid', 'true');
				expect(emailInput).toHaveAttribute(
					'aria-describedby',
					'settings-contact-email-error',
				);
			});

			await user.clear(emailInput);
			await user.type(emailInput, 'concierge@armoniq.com');
			await user.type(
				screen.getByLabelText(/^YouTube$/i),
				'https://youtube.com/@armoniq',
			);

			// Save settings
			await user.click(
				screen.getByRole('button', { name: 'Save Settings' }),
			);
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith(
					expect.objectContaining({
						storeName: 'Armoniq Boutique',
						isotipo:
							'https://res.cloudinary.com/armoniq/image/upload/v1/iso-2.png',
						contact: expect.objectContaining({
							email: 'concierge@armoniq.com',
						}),
						socialLinks: expect.objectContaining({
							youtube: 'https://youtube.com/@armoniq',
						}),
					}),
				);
			});
			expect(await screen.findByText('Synced')).toBeInTheDocument();
			unmount();

			// API error state
			const errClient = createTestClient();
			vi.spyOn(settingsService, 'get').mockRejectedValueOnce(
				new ApiClientError({ message: 'Unavailable', statusCode: 503 }),
			);
			render(
				<QueryClientProvider client={errClient}>
					<StoreSettingsManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/Unable to load store settings/i),
			).toBeInTheDocument();
		},
		15_000,
	);
});
