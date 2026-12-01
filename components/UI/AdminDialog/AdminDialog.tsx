'use client';

import { useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDialogModal } from '@/hooks/useDialogModal';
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

	useDialogModal({
		dialogRef,
		open,
		onClose,
	});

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
