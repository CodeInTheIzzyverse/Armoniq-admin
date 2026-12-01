'use client';

import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useUiStore, type ToastVariant } from '@/store/ui.store';
import './ToastContainer.scss';

function ToastIcon({ variant }: { variant: ToastVariant }) {
	switch (variant) {
		case 'success':
			return <CheckCircle2 size={18} aria-hidden="true" />;
		case 'warning':
			return <TriangleAlert size={18} aria-hidden="true" />;
		case 'error':
			return <AlertCircle size={18} aria-hidden="true" />;
		default:
			return <Info size={18} aria-hidden="true" />;
	}
}

export function ToastContainer() {
	const toasts = useUiStore((state) => state.toasts);
	const removeToast = useUiStore((state) => state.removeToast);

	useEffect(() => {
		if (toasts.length === 0) {
			return;
		}
		const latest = toasts[toasts.length - 1];
		const timer = setTimeout(() => {
			removeToast(latest.id);
		}, 5000);
		return () => clearTimeout(timer);
	}, [toasts, removeToast]);

	return (
		<div
			className="toast-region"
			role="region"
			aria-label="Notifications"
			aria-live="polite"
			aria-atomic="false"
		>
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`toast-item toast-item--${toast.variant}`}
					role={toast.variant === 'error' ? 'alert' : 'status'}
				>
					<span className="toast-item__icon">
						<ToastIcon variant={toast.variant} />
					</span>
					<div className="toast-item__body">
						<p className="toast-item__title">{toast.title}</p>
						{toast.description && (
							<p className="toast-item__description">
								{toast.description}
							</p>
						)}
					</div>
					<button
						type="button"
						className="toast-item__close"
						aria-label={`Dismiss notification: ${toast.title}`}
						onClick={() => removeToast(toast.id)}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>
			))}
		</div>
	);
}
