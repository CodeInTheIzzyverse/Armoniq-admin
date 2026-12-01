'use client';

import {
	useEffect,
	useId,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { ChevronDown } from 'lucide-react';
import './DropdownPanel.scss';

export interface DropdownActionItem {
	id: string;
	label: string;
	icon?: ReactNode;
	variant?: 'default' | 'danger';
	disabled?: boolean;
	onSelect: () => void;
}

export interface DropdownPanelProps {
	label: string;
	items: readonly DropdownActionItem[];
	align?: 'start' | 'end';
	triggerAriaLabel?: string;
	disabled?: boolean;
}

function supportsNativePopover(): boolean {
	return (
		typeof HTMLElement !== 'undefined' &&
		Object.hasOwn(HTMLElement.prototype, 'popover')
	);
}

export function DropdownPanel({
	label,
	items,
	align = 'start',
	triggerAriaLabel,
	disabled = false,
}: DropdownPanelProps) {
	const panelId = useId();
	const wrapperRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const [fallbackOpen, setFallbackOpen] = useState(false);

	useEffect(() => {
		if (!fallbackOpen) {
			return;
		}
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setFallbackOpen(false);
			}
		};
		const handlePointerDown = (event: MouseEvent) => {
			if (
				wrapperRef.current &&
				!wrapperRef.current.contains(event.target as Node)
			) {
				setFallbackOpen(false);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		document.addEventListener('mousedown', handlePointerDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
			document.removeEventListener('mousedown', handlePointerDown);
		};
	}, [fallbackOpen]);

	const closePanel = () => {
		const panel = panelRef.current;
		if (
			panel &&
			supportsNativePopover() &&
			typeof panel.hidePopover === 'function'
		) {
			try {
				panel.hidePopover();
			} catch {
				// Ignore if already hidden
			}
		}
		setFallbackOpen(false);
	};

	const handleTriggerClick = () => {
		if (disabled) {
			return;
		}
		if (!supportsNativePopover()) {
			setFallbackOpen((prev) => !prev);
		}
	};

	return (
		<div ref={wrapperRef} className="ui-dropdown">
			<button
				type="button"
				className="ui-dropdown__trigger"
				disabled={disabled}
				aria-label={triggerAriaLabel}
				aria-expanded={supportsNativePopover() ? undefined : fallbackOpen}
				popoverTarget={supportsNativePopover() ? panelId : undefined}
				onClick={handleTriggerClick}
			>
				<span>{label}</span>
				<ChevronDown size={14} aria-hidden="true" />
			</button>

			<div
				ref={panelRef}
				id={panelId}
				popover="auto"
				className={`ui-dropdown__panel ui-dropdown__panel--${align} ${fallbackOpen ? 'ui-dropdown__panel--fallback-open' : ''}`}
			>
				{items.map((item) => (
					<button
						key={item.id}
						type="button"
						disabled={item.disabled}
						className={`ui-dropdown__item ${item.variant === 'danger' ? 'ui-dropdown__item--danger' : ''}`}
						onClick={() => {
							closePanel();
							item.onSelect();
						}}
					>
						{item.icon && (
							<span
								className="ui-dropdown__item-icon"
								aria-hidden="true"
							>
								{item.icon}
							</span>
						)}
						<span>{item.label}</span>
					</button>
				))}
			</div>
		</div>
	);
}
