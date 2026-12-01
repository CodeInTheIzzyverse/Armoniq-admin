import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
	id: string;
	title: string;
	description?: string;
	variant: ToastVariant;
}

export interface UiState {
	sidebarCollapsed: boolean;
	mobileDrawerOpen: boolean;
	theme: ThemeMode;
	toasts: ToastItem[];
	toggleSidebar: () => void;
	setSidebarCollapsed: (collapsed: boolean) => void;
	openMobileDrawer: () => void;
	closeMobileDrawer: () => void;
	toggleMobileDrawer: () => void;
	setTheme: (theme: ThemeMode) => void;
	cycleTheme: () => void;
	addToast: (toast: Omit<ToastItem, 'id'>) => string;
	removeToast: (id: string) => void;
	clearToasts: () => void;
}

const THEME_ORDER: readonly ThemeMode[] = ['system', 'light', 'dark'];

let toastSequence = 0;

function createToastId(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	toastSequence += 1;
	return `toast-${Date.now()}-${toastSequence}`;
}

export const useUiStore = create<UiState>()(
	persist(
		(set) => ({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],

			toggleSidebar: () =>
				set((state) => ({
					sidebarCollapsed: !state.sidebarCollapsed,
				})),

			setSidebarCollapsed: (collapsed) =>
				set({ sidebarCollapsed: collapsed }),

			openMobileDrawer: () => set({ mobileDrawerOpen: true }),

			closeMobileDrawer: () => set({ mobileDrawerOpen: false }),

			toggleMobileDrawer: () =>
				set((state) => ({
					mobileDrawerOpen: !state.mobileDrawerOpen,
				})),

			setTheme: (theme) => set({ theme }),

			cycleTheme: () =>
				set((state) => {
					const currentIndex = THEME_ORDER.indexOf(state.theme);
					const nextIndex = (currentIndex + 1) % THEME_ORDER.length;
					return { theme: THEME_ORDER[nextIndex] };
				}),

			addToast: (toast) => {
				const id = createToastId();
				set((state) => ({
					toasts: [...state.toasts.slice(-3), { ...toast, id }],
				}));
				return id;
			},

			removeToast: (id) =>
				set((state) => ({
					toasts: state.toasts.filter((item) => item.id !== id),
				})),

			clearToasts: () => set({ toasts: [] }),
		}),
		{
			name: 'armoniq-admin-ui',
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				sidebarCollapsed: state.sidebarCollapsed,
				theme: state.theme,
			}),
		},
	),
);
