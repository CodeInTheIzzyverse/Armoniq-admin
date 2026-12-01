'use client';

import { useEffect, type RefObject } from 'react';

export interface UseDialogModalOptions {
	dialogRef: RefObject<HTMLDialogElement | null>;
	open: boolean;
	onClose: () => void;
	dismissDisabled?: boolean;
}

export function useDialogModal({
	dialogRef,
	open,
	onClose,
	dismissDisabled = false,
}: UseDialogModalOptions): void {
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}

		if (open && !dialog.open) {
			if (typeof dialog.showModal === 'function') {
				dialog.showModal();
			} else {
				dialog.setAttribute('open', '');
			}
		} else if (!open && dialog.open) {
			if (typeof dialog.close === 'function') {
				dialog.close();
			} else {
				dialog.removeAttribute('open');
			}
		}
	}, [dialogRef, open]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}

		const handleBackdropClick = (event: MouseEvent) => {
			if (!dismissDisabled && event.target === dialog) {
				onClose();
			}
		};

		dialog.addEventListener('click', handleBackdropClick);
		return () => dialog.removeEventListener('click', handleBackdropClick);
	}, [dialogRef, onClose, dismissDisabled]);
}
