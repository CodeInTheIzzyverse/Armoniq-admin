export type MarketingStatusFilter = 'all' | 'active' | 'inactive';

export type BannerScheduleState = 'live' | 'scheduled' | 'expired' | 'inactive';

export interface BannerRecord {
	id: string;
	title: string;
	description?: string;
	image: string;
	link?: string;
	position: number;
	isActive: boolean;
	startAt?: string;
	endAt?: string;
	createdAt: string;
	updatedAt: string;
}

export interface BannersQueryParams {
	isActive?: boolean;
	page?: number;
	limit?: number;
}

export interface CreateBannerPayload {
	title: string;
	description?: string;
	image: string;
	link?: string;
	position?: number;
	isActive?: boolean;
	startAt?: string;
	endAt?: string;
}

export type UpdateBannerPayload = Partial<CreateBannerPayload>;

export interface SlideRecord {
	id: string;
	title: string;
	description?: string;
	image: string;
	link?: string;
	ctaText?: string;
	ctaLink?: string;
	order: number;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface SlidesQueryParams {
	isActive?: boolean;
	page?: number;
	limit?: number;
}

export interface CreateSlidePayload {
	title: string;
	description?: string;
	image: string;
	link?: string;
	ctaText?: string;
	ctaLink?: string;
	order?: number;
	isActive?: boolean;
}

export type UpdateSlidePayload = Partial<CreateSlidePayload>;
