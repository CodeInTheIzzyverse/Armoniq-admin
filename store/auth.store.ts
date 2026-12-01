import { create } from 'zustand';
import { hasAdminAccess } from '@/constants/permissions';
import type { AuthStatus, AuthUser } from '@/types/auth.types';

export interface AuthState {
	user: AuthUser | null;
	status: AuthStatus;
	error: string | null;
	setSession: (user: AuthUser) => void;
	setStatus: (status: AuthStatus) => void;
	setError: (error: string | null) => void;
	markForbidden: (user?: AuthUser | null) => void;
	clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
	user: null,
	status: 'idle',
	error: null,

	setSession: (user) =>
		set({
			user,
			status: hasAdminAccess(user.role) ? 'authenticated' : 'forbidden',
			error: null,
		}),

	setStatus: (status) => set({ status }),

	setError: (error) => set({ error }),

	markForbidden: (user = null) =>
		set((state) => ({
			user: user ?? state.user,
			status: 'forbidden',
			error: 'Administrator privileges are required to access this panel.',
		})),

	clearSession: () =>
		set({
			user: null,
			status: 'unauthenticated',
			error: null,
		}),
}));
