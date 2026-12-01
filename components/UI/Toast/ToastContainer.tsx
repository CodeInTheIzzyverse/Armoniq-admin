'use client';

import { useEffect, useRef, useState } from 'react';
import {
	AlertCircle,
	CheckCircle2,
	Info,
	TriangleAlert,
	X,
} from 'lucide-react';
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

function announceWithAriaNotify(message: string) {
	const doc = document as Document & {
		ariaNotify?: (text: string, options?: { priority?: string }) => void;
	};
	if (typeof doc.ariaNotify === 'function') {
		try {
			doc.ariaNotify(message, { priority: 'normal' });
		} catch {
			// Fallback live region remains mounted in DOM
		}
	}
}

export function ToastContainer() {
	const toasts = useUiStore((state) => state.toasts);
	const removeToast = useUiStore((state) => state.removeToast);
	const [isPaused, setIsPaused] = useState(false);
	const toastNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
	const announcedIdsRef = useRef<Set<string>>(new Set());

	useEffect(() => {
		for (const toast of toasts) {
			const node = toastNodesRef.current.get(toast.id);
			if (
				node &&
				typeof node.showPopover === 'function' &&
				!node.matches(':popover-open')
			) {
				try {
					node.showPopover();
				} catch {
					// Ignore if browser does not support popover or already open
				}
			}
			if (!announcedIdsRef.current.has(toast.id)) {
				announcedIdsRef.current.add(toast.id);
				const text = toast.description
					? `${toast.title}. ${toast.description}`
					: toast.title;
				announceWithAriaNotify(text);
			}
		}
	}, [toasts]);

	useEffect(() => {
		if (toasts.length === 0 || isPaused) {
			return;
		}
		const latest = toasts[toasts.length - 1];
		if (!latest) {
			return;
		}
		const durationMs = latest.variant === 'error' ? 7500 : 5000;
		const timer = setTimeout(() => {
			removeToast(latest.id);
		}, durationMs);
		return () => clearTimeout(timer);
	}, [toasts, isPaused, removeToast]);

	const handleDismiss = (id: string, index: number) => {
		const nextToast = toasts[index + 1] ?? toasts[index - 1];
		removeToast(id);
		if (nextToast) {
			const nextNode = toastNodesRef.current.get(nextToast.id);
			const nextClose = nextNode?.querySelector<HTMLButtonElement>(
				'.toast-item__close',
			);
			nextClose?.focus();
		}
	};

	return (
		<div
			className="toast-region"
			role="region"
			aria-label="Notifications"
			aria-live="polite"
			aria-atomic="false"
			onMouseEnter={() => setIsPaused(true)}
			onMouseLeave={() => setIsPaused(false)}
			onFocusCapture={() => setIsPaused(true)}
			onBlurCapture={(event) => {
				if (
					!event.currentTarget.contains(
						event.relatedTarget as Node | null,
					)
				) {
					setIsPaused(false);
				}
			}}
		>
			{toasts.map((toast, index) => {
				const popoverId = `armoniq-toast-${toast.id}`;
				const setToastNodeRef = (el: HTMLElement | null) => {
					if (el) {
						toastNodesRef.current.set(toast.id, el as HTMLDivElement);
					} else {
						toastNodesRef.current.delete(toast.id);
					}
				};
				const content = (
					<>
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
							popoverTarget={popoverId}
							popoverTargetAction="hide"
							onClick={() => handleDismiss(toast.id, index)}
						>
							<X size={16} aria-hidden="true" />
						</button>
					</>
				);

				if (toast.variant === 'error') {
					return (
						<div
							key={toast.id}
							id={popoverId}
							ref={setToastNodeRef}
							popover="manual"
							className="toast-item toast-item--error"
							role="alert"
						>
							{content}
						</div>
					);
				}

				return (
					<output
						key={toast.id}
						id={popoverId}
						ref={setToastNodeRef}
						popover="manual"
						className={`toast-item toast-item--${toast.variant}`}
					>
						{content}
					</output>
				);
			})}
		</div>
	);
}
