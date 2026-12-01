export interface StoreContactInfo {
	email?: string;
	phone?: string;
	address?: string;
}

export interface StoreSocialLinks {
	facebook?: string;
	instagram?: string;
	twitter?: string;
	youtube?: string;
	tiktok?: string;
}

export interface StoreSettingsRecord {
	id: string;
	storeName: string;
	slogan?: string;
	description?: string;
	favicon?: string;
	headerLogo?: string;
	footerLogo?: string;
	isotipo?: string;
	contact: StoreContactInfo;
	socialLinks: StoreSocialLinks;
	currency: string;
	createdAt: string;
	updatedAt: string;
}

export interface UpdateStoreSettingsPayload {
	storeName?: string;
	slogan?: string;
	description?: string;
	favicon?: string;
	headerLogo?: string;
	footerLogo?: string;
	isotipo?: string;
	contact?: StoreContactInfo;
	socialLinks?: StoreSocialLinks;
	currency?: string;
}

export type BrandLogoSlotKey =
	| 'isotipo'
	| 'headerLogo'
	| 'footerLogo'
	| 'favicon';

export type SocialPlatformKey = keyof StoreSocialLinks;
export type BrandingPreviewSurface = 'light' | 'dark';
