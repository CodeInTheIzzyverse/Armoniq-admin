import { create } from 'zustand';
import { hasAdminAccess } from '@/constants/permissions';
import type { AuthStatus, AuthUser } from '@/types/auth.types';

export interface AuthState {
	user: AuthUser | null;
	status: AuthStatus;
	error: string | null;
	sessionExpiresAt: number | null;
	sessionExpired: boolean;
	setSession: (user: AuthUser, accessTokenExpiresIn?: number) => void;
	updateSessionExpiry: (accessTokenExpiresIn: number) => void;
	setStatus: (status: AuthStatus) => void;
	setError: (error: string | null) => void;
	markForbidden: (user?: AuthUser | null) => void;
	markSessionExpired: () => void;
	clearSession: () => void;
}

function resolveSessionExpiresAt(
	isAdmin: boolean,
	accessTokenExpiresIn: number | undefined,
	currentExpiresAt: number | null,
): number | null {
	if (!isAdmin) {
		return null;
	}
	if (typeof accessTokenExpiresIn === 'number') {
		return Date.now() + accessTokenExpiresIn * 1000;
	}
	return currentExpiresAt;
}

export const useAuthStore = create<AuthState>((set) => ({
	user: null,
	status: 'idle',
	error: null,
	sessionExpiresAt: null,
	sessionExpired: false,

	setSession: (user, accessTokenExpiresIn) =>
		set((state) => {
			const isAdmin = hasAdminAccess(user.role);
			return {
				user,
				status: isAdmin ? 'authenticated' : 'forbidden',
				error: null,
				sessionExpired: false,
				sessionExpiresAt: resolveSessionExpiresAt(
					isAdmin,
					accessTokenExpiresIn,
					state.sessionExpiresAt,
				),
			};
		}),

	updateSessionExpiry: (accessTokenExpiresIn) =>
		set({
			sessionExpiresAt: Date.now() + accessTokenExpiresIn * 1000,
			sessionExpired: false,
		}),

	setStatus: (status) => set({ status }),

	setError: (error) => set({ error }),

	markForbidden: (user = null) =>
		set((state) => ({
			user: user ?? state.user,
			status: 'forbidden',
			error: 'Administrator privileges are required to access this panel.',
		})),

	markSessionExpired: () =>
		set({
			user: null,
			status: 'unauthenticated',
			error: 'Your session has expired. Please sign in again.',
			sessionExpiresAt: null,
			sessionExpired: true,
		}),

	clearSession: () =>
		set({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		}),
}));
