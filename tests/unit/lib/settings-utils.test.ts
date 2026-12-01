import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	countConfiguredBrandAssets,
	getActiveSocialEntries,
	mapSettingsRecordToFormValues,
	normalizeSettingsFormToPayload,
} from '@/lib/settings-utils';
import { storeSettingsFormSchema } from '@/lib/validations/settings.schema';
import { httpClient } from '@/services/api/http-client';
import { settingsService } from '@/services/api/settings.service';
import type { StoreSettingsRecord } from '@/types/settings.types';

const SAMPLE_SETTINGS: StoreSettingsRecord = {
	id: 'set-1',
	storeName: 'Armoniq',
	slogan: 'Boutique Musical Instruments',
	description: 'Curated instruments and studio audio.',
	favicon: 'https://res.cloudinary.com/armoniq/image/upload/v1/favicon.png',
	headerLogo:
		'https://res.cloudinary.com/armoniq/image/upload/v1/header-logo.png',
	footerLogo:
		'https://res.cloudinary.com/armoniq/image/upload/v1/footer-logo.png',
	isotipo: 'https://res.cloudinary.com/armoniq/image/upload/v1/isotipo.png',
	contact: {
		email: 'support@armoniq.com',
		phone: '+57 300 123 4567',
		address: 'Calle 100 #15-20, Bogotá',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniq',
		youtube: 'https://youtube.com/@armoniq',
	},
	currency: 'COP',
	createdAt: '2026-11-01T00:00:00.000Z',
	updatedAt: '2026-11-20T00:00:00.000Z',
};

describe('store settings schema, helpers, and service', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('maps settings to form values, normalizes payloads, and counts assets/socials', () => {
		const defaults = mapSettingsRecordToFormValues(undefined);
		expect(defaults.storeName).toBe('Armoniq');
		expect(countConfiguredBrandAssets(defaults)).toBe(0);
		expect(getActiveSocialEntries(undefined)).toEqual([]);

		const formValues = mapSettingsRecordToFormValues(SAMPLE_SETTINGS);
		expect(countConfiguredBrandAssets(formValues)).toBe(4);
		expect(
			getActiveSocialEntries(formValues.socialLinks).map((s) => s.key),
		).toEqual(['instagram', 'youtube']);

		const payload = normalizeSettingsFormToPayload({
			...formValues,
			storeName: '  Armoniq Pro  ',
			currency: 'usd',
			contact: {
				email: '  hello@armoniq.com  ',
				phone: '  +57 301 000 0000 ',
				address: '  Bogotá  ',
			},
		});
		expect(payload.storeName).toBe('Armoniq Pro');
		expect(payload.currency).toBe('USD');
		expect(payload.contact?.email).toBe('hello@armoniq.com');

		const emptyOptionalPayload = normalizeSettingsFormToPayload({
			storeName: 'Minimal',
			slogan: undefined,
			description: undefined,
			currency: 'cop',
			isotipo: undefined,
			headerLogo: undefined,
			footerLogo: undefined,
			favicon: undefined,
			contact: { email: '', phone: undefined, address: undefined },
			socialLinks: {},
		});
		expect(emptyOptionalPayload.contact?.email).toBeUndefined();
		expect(emptyOptionalPayload.headerLogo).toBe('');
	});

	it('validates storeSettingsFormSchema including email and URL constraints', () => {
		const valid = mapSettingsRecordToFormValues(SAMPLE_SETTINGS);
		expect(storeSettingsFormSchema.safeParse(valid).success).toBe(true);

		expect(
			storeSettingsFormSchema.safeParse({
				...valid,
				storeName: 'A',
			}).success,
		).toBe(false);

		expect(
			storeSettingsFormSchema.safeParse({
				...valid,
				contact: { ...valid.contact, email: 'invalid-email' },
			}).success,
		).toBe(false);

		expect(
			storeSettingsFormSchema.safeParse({
				...valid,
				headerLogo: 'javascript:alert(1)',
			}).success,
		).toBe(false);

		expect(
			storeSettingsFormSchema.safeParse({
				...valid,
				socialLinks: {
					...valid.socialLinks,
					instagram: 'not-a-valid-url',
				},
			}).success,
		).toBe(false);
	});

	it('fetches and patches store settings via settingsService', async () => {
		const getSpy = vi
			.spyOn(httpClient, 'get')
			.mockResolvedValueOnce({ data: SAMPLE_SETTINGS } as never);
		const patchSpy = vi
			.spyOn(httpClient, 'patch')
			.mockResolvedValueOnce({
				data: { ...SAMPLE_SETTINGS, storeName: 'Armoniq Studio' },
			} as never);

		const fetched = await settingsService.get();
		expect(fetched.storeName).toBe('Armoniq');
		expect(getSpy).toHaveBeenCalledWith('/store-settings');

		const updated = await settingsService.update({
			storeName: 'Armoniq Studio',
		});
		expect(updated.storeName).toBe('Armoniq Studio');
		expect(patchSpy).toHaveBeenCalledWith('/store-settings', {
			storeName: 'Armoniq Studio',
		});
	});
});
