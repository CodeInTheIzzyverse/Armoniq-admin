'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/UI/Button/Button';
import './ConfirmDialog.scss';

export interface ConfirmDialogProps {
	open: boolean;
	title: string;
	description: string;
	confirmLabel?: string;
	cancelLabel?: string;
	variant?: 'danger' | 'primary';
	loading?: boolean;
	extraContent?: ReactNode;
	onConfirm: () => void;
	onClose: () => void;
}

export function ConfirmDialog({
	open,
	title,
	description,
	confirmLabel = 'Confirm',
	cancelLabel = 'Cancel',
	variant = 'danger',
	loading = false,
	extraContent,
	onConfirm,
	onClose,
}: ConfirmDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descId = useId();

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
	}, [open]);

	const handleDialogClose = () => {
		const dialog = dialogRef.current;
		if (dialog) {
			dialog.returnValue = '';
		}
		if (open) {
			onClose();
		}
	};

	return (
		<dialog
			ref={dialogRef}
			className="confirm-dialog"
			aria-labelledby={titleId}
			aria-describedby={descId}
			onClose={handleDialogClose}
			onCancel={(event) => {
				if (loading) {
					event.preventDefault();
				}
			}}
		>
			<div className="confirm-dialog__surface">
				<header className="confirm-dialog__header">
					<span
						className={`confirm-dialog__icon confirm-dialog__icon--${variant}`}
						aria-hidden="true"
					>
						<AlertTriangle size={20} />
					</span>
					<h1 id={titleId} className="confirm-dialog__title">
						{title}
					</h1>
					<button
						type="button"
						className="confirm-dialog__close"
						onClick={onClose}
						disabled={loading}
						aria-label="Close dialog"
					>
						<X size={18} aria-hidden="true" />
					</button>
				</header>

				<p id={descId} className="confirm-dialog__description">
					{description}
				</p>

				{extraContent && (
					<div className="confirm-dialog__extra">{extraContent}</div>
				)}

				<footer className="confirm-dialog__actions">
					<Button
						type="button"
						variant="secondary"
						onClick={onClose}
						disabled={loading}
						autoFocus
					>
						{cancelLabel}
					</Button>
					<Button
						type="button"
						variant={variant}
						loading={loading}
						onClick={onConfirm}
					>
						{confirmLabel}
					</Button>
				</footer>
			</div>
		</dialog>
	);
}
