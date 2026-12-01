'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import './AdminDialog.scss';

export interface AdminDialogProps {
	open: boolean;
	title: string;
	description?: string;
	size?: 'sm' | 'md' | 'lg';
	children: ReactNode;
	footer?: ReactNode;
	onClose: () => void;
}

export function AdminDialog({
	open,
	title,
	description,
	size = 'md',
	children,
	footer,
	onClose,
}: AdminDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descriptionId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}
		if (open) {
			if (!dialog.open) {
				if (typeof dialog.showModal === 'function') {
					dialog.showModal();
				} else {
					dialog.setAttribute('open', '');
				}
			}
		} else if (dialog.open) {
			if (typeof dialog.close === 'function') {
				dialog.close();
			} else {
				dialog.removeAttribute('open');
			}
		}
	}, [open]);

	if (!open) {
		return null;
	}

	return (
		<dialog
			ref={dialogRef}
			className={`ui-dialog ui-dialog--${size}`}
			aria-labelledby={titleId}
			aria-describedby={description ? descriptionId : undefined}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) {
					onClose();
				}
			}}
		>
			<div className="ui-dialog__surface">
				<header className="ui-dialog__header">
					<div>
						<h3 id={titleId} className="ui-dialog__title">
							{title}
						</h3>
						{description && (
							<p
								id={descriptionId}
								className="ui-dialog__description"
							>
								{description}
							</p>
						)}
					</div>
					<button
						type="button"
						className="ui-dialog__close"
						aria-label={`Close dialog: ${title}`}
						onClick={onClose}
					>
						<X size={18} aria-hidden="true" />
					</button>
				</header>

				<div className="ui-dialog__body">{children}</div>

				{footer && <footer className="ui-dialog__footer">{footer}</footer>}
			</div>
		</dialog>
	);
}
