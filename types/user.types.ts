import type { UserRole } from '@/types/auth.types';
import type {
	AdminUserRecord,
	PaginatedResponse,
} from '@/types/dashboard.types';

export type { AdminUserRecord, PaginatedResponse, UserRole };

export type UserSortBy = 'createdAt' | 'name' | 'role' | 'status';
export type UserSortOrder = 'asc' | 'desc';

export type UserStatusFilter = 'all' | 'active' | 'inactive';
export type UserRoleFilter = 'all' | UserRole;
export type UserVerificationFilter = 'all' | 'verified' | 'unverified';

export interface UsersQueryParams {
	page?: number;
	limit?: number;
}

export interface UsersFilterCriteria {
	search?: string;
	role?: UserRoleFilter;
	status?: UserStatusFilter;
	verification?: UserVerificationFilter;
}

export interface UpdateUserPayload {
	role?: UserRole;
	isActive?: boolean;
}

export interface UserSavedAddress {
	id: string;
	name: string;
	address: string;
	details?: string;
	city: string;
	state: string;
	country: string;
	postalCode?: string;
	latitude?: number;
	longitude?: number;
	isDefault?: boolean;
	source?: 'saved' | 'order';
}

export type LoginAttemptReason =
	| 'SUCCESS'
	| 'INVALID_CREDENTIALS'
	| 'USER_NOT_FOUND'
	| 'ACCOUNT_DISABLED'
	| 'EMAIL_NOT_VERIFIED'
	| 'RATE_LIMITED';

export interface LoginAttemptRecord {
	id: string;
	email: string;
	userId?: string;
	ip: string;
	userAgent: string;
	timestamp: string;
	success: boolean;
	reason: LoginAttemptReason;
}

export interface LoginAttemptsQueryParams {
	userId?: string;
	email?: string;
	success?: boolean;
	reason?: LoginAttemptReason;
	page?: number;
	limit?: number;
}

export interface LoginAttemptsResult {
	attempts: LoginAttemptRecord[];
	total: number;
	endpointAvailable: boolean;
}

export interface UserSummaryMetrics {
	totalUsers: number;
	adminCount: number;
	activeCount: number;
	inactiveCount: number;
	verifiedCount: number;
}

export interface LoginAttemptMetrics {
	total: number;
	succeeded: number;
	failed: number;
	recentFailedCount: number;
	isLockoutRisk: boolean;
	uniqueIps: number;
}
