export type UserRole = 'ADMIN' | 'CLIENT';

export type AuthStatus =
	| 'idle'
	| 'loading'
	| 'authenticated'
	| 'unauthenticated'
	| 'forbidden';

export interface AuthUser {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: UserRole;
	avatar?: string;
	isActive?: boolean;
	isEmailVerified?: boolean;
}

export interface LoginCredentials {
	email: string;
	password: string;
}

export interface LoginResponse {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: UserRole;
	accessTokenExpiresIn: number;
	refreshTokenExpiresIn: number;
}

export interface MessageResponse {
	message: string;
}
