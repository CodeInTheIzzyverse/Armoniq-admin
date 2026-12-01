'use client';

import { useCallback } from 'react';
import { useUiStore, type ToastVariant } from '@/store/ui.store';

export interface NotificationOptions {
	title: string;
	description?: string;
	variant?: ToastVariant;
}

export function useAdminNotifications() {
	const addToast = useUiStore((state) => state.addToast);
	const removeToast = useUiStore((state) => state.removeToast);
	const clearToasts = useUiStore((state) => state.clearToasts);

	const notify = useCallback(
		({ title, description, variant = 'info' }: NotificationOptions) =>
			addToast({ title, description, variant }),
		[addToast],
	);

	const notifySuccess = useCallback(
		(title: string, description?: string) =>
			addToast({ title, description, variant: 'success' }),
		[addToast],
	);

	const notifyWarning = useCallback(
		(title: string, description?: string) =>
			addToast({ title, description, variant: 'warning' }),
		[addToast],
	);

	const notifyError = useCallback(
		(title: string, description?: string) =>
			addToast({ title, description, variant: 'error' }),
		[addToast],
	);

	const notifyInfo = useCallback(
		(title: string, description?: string) =>
			addToast({ title, description, variant: 'info' }),
		[addToast],
	);

	const notifyConfirmation = useCallback(
		(title: string, description?: string) =>
			addToast({ title, description, variant: 'success' }),
		[addToast],
	);

	return {
		notify,
		notifySuccess,
		notifyWarning,
		notifyError,
		notifyInfo,
		notifyConfirmation,
		dismiss: removeToast,
		clearAll: clearToasts,
	};
}
