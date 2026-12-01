import type { StoreSettingsFormValues } from '@/lib/validations/settings.schema';
import type {
	BrandLogoSlotKey,
	SocialPlatformKey,
	StoreSettingsRecord,
	StoreSocialLinks,
	UpdateStoreSettingsPayload,
} from '@/types/settings.types';

export const SUPPORTED_CURRENCIES: ReadonlyArray<{
	code: string;
	label: string;
}> = [
	{ code: 'COP', label: 'COP — Colombian Peso ($)' },
	{ code: 'USD', label: 'USD — US Dollar ($)' },
	{ code: 'EUR', label: 'EUR — Euro (€)' },
	{ code: 'MXN', label: 'MXN — Mexican Peso ($)' },
	{ code: 'GBP', label: 'GBP — British Pound (£)' },
];

export const BRAND_LOGO_SLOTS: ReadonlyArray<{
	key: BrandLogoSlotKey;
	label: string;
	hint: string;
	surface: 'light' | 'dark' | 'neutral';
}> = [
	{
		key: 'isotipo',
		label: 'Isotipo (Brand Mark)',
		hint: 'Square compact emblem (e.g. 512×512 PNG/SVG) used in avatars, mobile headers, and loading badges.',
		surface: 'neutral',
	},
	{
		key: 'headerLogo',
		label: 'Header Logo',
		hint: 'Horizontal primary logo displayed in the storefront navigation bar (recommended transparent PNG/SVG).',
		surface: 'light',
	},
	{
		key: 'footerLogo',
		label: 'Footer Logo',
		hint: 'Logo variant optimized for the dark storefront footer surface.',
		surface: 'dark',
	},
	{
		key: 'favicon',
		label: 'Favicon',
		hint: 'Small icon (32×32 or 64×64 PNG/ICO) shown in browser tabs and bookmarks.',
		surface: 'neutral',
	},
];

export const SOCIAL_PLATFORMS: ReadonlyArray<{
	key: SocialPlatformKey;
	label: string;
	placeholder: string;
}> = [
	{
		key: 'instagram',
		label: 'Instagram',
		placeholder: 'https://instagram.com/armoniq',
	},
	{
		key: 'facebook',
		label: 'Facebook',
		placeholder: 'https://facebook.com/armoniq',
	},
	{
		key: 'youtube',
		label: 'YouTube',
		placeholder: 'https://youtube.com/@armoniq',
	},
	{
		key: 'tiktok',
		label: 'TikTok',
		placeholder: 'https://tiktok.com/@armoniq',
	},
	{
		key: 'twitter',
		label: 'X (Twitter)',
		placeholder: 'https://x.com/armoniq',
	},
];

export function mapSettingsRecordToFormValues(
	settings?: StoreSettingsRecord,
): StoreSettingsFormValues {
	return {
		storeName: settings?.storeName ?? 'Armoniq',
		slogan: settings?.slogan ?? '',
		description: settings?.description ?? '',
		currency: settings?.currency ?? 'COP',
		isotipo: settings?.isotipo ?? '',
		headerLogo: settings?.headerLogo ?? '',
		footerLogo: settings?.footerLogo ?? '',
		favicon: settings?.favicon ?? '',
		contact: {
			email: settings?.contact?.email ?? '',
			phone: settings?.contact?.phone ?? '',
			address: settings?.contact?.address ?? '',
		},
		socialLinks: {
			facebook: settings?.socialLinks?.facebook ?? '',
			instagram: settings?.socialLinks?.instagram ?? '',
			twitter: settings?.socialLinks?.twitter ?? '',
			youtube: settings?.socialLinks?.youtube ?? '',
			tiktok: settings?.socialLinks?.tiktok ?? '',
		},
	};
}

export function normalizeSettingsFormToPayload(
	values: StoreSettingsFormValues,
): UpdateStoreSettingsPayload {
	const cleanOptional = (val?: string): string | undefined => {
		const trimmed = val?.trim();
		return trimmed ? trimmed : undefined;
	};

	return {
		storeName: values.storeName.trim(),
		slogan: values.slogan?.trim() ?? '',
		description: values.description?.trim() ?? '',
		currency: values.currency.trim().toUpperCase(),
		isotipo: values.isotipo?.trim() ?? '',
		headerLogo: values.headerLogo?.trim() ?? '',
		footerLogo: values.footerLogo?.trim() ?? '',
		favicon: values.favicon?.trim() ?? '',
		contact: {
			...(cleanOptional(values.contact.email)
				? { email: cleanOptional(values.contact.email) }
				: {}),
			phone: values.contact.phone?.trim() ?? '',
			address: values.contact.address?.trim() ?? '',
		},
		socialLinks: {
			facebook: values.socialLinks.facebook?.trim() ?? '',
			instagram: values.socialLinks.instagram?.trim() ?? '',
			twitter: values.socialLinks.twitter?.trim() ?? '',
			youtube: values.socialLinks.youtube?.trim() ?? '',
			tiktok: values.socialLinks.tiktok?.trim() ?? '',
		},
	};
}

export function getActiveSocialEntries(
	socialLinks?: StoreSocialLinks,
): Array<{ key: SocialPlatformKey; label: string; url: string }> {
	if (!socialLinks) {
		return [];
	}
	return SOCIAL_PLATFORMS.flatMap((platform) => {
		const url = socialLinks[platform.key]?.trim();
		if (!url) {
			return [];
		}
		return [{ key: platform.key, label: platform.label, url }];
	});
}

export function countConfiguredBrandAssets(
	values: Pick<
		StoreSettingsFormValues,
		'isotipo' | 'headerLogo' | 'footerLogo' | 'favicon'
	>,
): number {
	return [
		values.isotipo,
		values.headerLogo,
		values.footerLogo,
		values.favicon,
	].filter((item) => Boolean(item?.trim())).length;
}
