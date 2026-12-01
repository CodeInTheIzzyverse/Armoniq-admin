'use client';

import {
	useEffect,
	useId,
	useRef,
	type KeyboardEvent,
	type ReactNode,
} from 'react';
import './Tabs.scss';

export interface TabItem {
	id: string;
	label: string;
	badge?: string | number;
	icon?: ReactNode;
	content: ReactNode;
}

export interface TabsProps {
	items: readonly TabItem[];
	activeTabId: string;
	onTabChange: (tabId: string) => void;
	ariaLabel: string;
}

export function Tabs({
	items,
	activeTabId,
	onTabChange,
	ariaLabel,
}: TabsProps) {
	const baseId = useId();
	const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
	const panelRefs = useRef<Map<string, HTMLDivElement>>(new Map());

	useEffect(() => {
		const activeTab = tabRefs.current.get(activeTabId);
		if (activeTab && typeof activeTab.scrollIntoView === 'function') {
			try {
				activeTab.scrollIntoView({
					block: 'nearest',
					inline: 'nearest',
				});
			} catch {
				// Ignore scrollIntoView errors in synthetic test environments
			}
		}
	}, [activeTabId]);

	useEffect(() => {
		const cleanups: Array<() => void> = [];

		for (const item of items) {
			const panel = panelRefs.current.get(item.id);
			if (!panel) {
				continue;
			}

			if (item.id === activeTabId) {
				panel.removeAttribute('hidden');
			} else {
				panel.setAttribute('hidden', 'until-found');
			}

			const handleBeforeMatch = () => {
				onTabChange(item.id);
			};
			panel.addEventListener('beforematch', handleBeforeMatch);
			cleanups.push(() =>
				panel.removeEventListener('beforematch', handleBeforeMatch),
			);
		}

		return () => {
			for (const cleanup of cleanups) {
				cleanup();
			}
		};
	}, [activeTabId, items, onTabChange]);

	const handleKeyDown = (
		index: number,
		event: KeyboardEvent<HTMLButtonElement>,
	) => {
		let nextIndex: number | null = null;
		if (event.key === 'ArrowRight') {
			nextIndex = (index + 1) % items.length;
		} else if (event.key === 'ArrowLeft') {
			nextIndex = (index - 1 + items.length) % items.length;
		} else if (event.key === 'Home') {
			nextIndex = 0;
		} else if (event.key === 'End') {
			nextIndex = items.length - 1;
		}

		if (nextIndex !== null) {
			event.preventDefault();
			const targetItem = items[nextIndex];
			if (targetItem) {
				onTabChange(targetItem.id);
				tabRefs.current.get(targetItem.id)?.focus();
			}
		}
	};

	const tablistExtraAttrs = {
		focusgroup: 'tablist nomemory',
	} as Record<string, string>;

	return (
		<div className="ui-tabs">
			<div
				role="tablist"
				aria-label={ariaLabel}
				className="ui-tabs__list"
				{...tablistExtraAttrs}
			>
				{items.map((item, index) => {
					const isSelected = item.id === activeTabId;
					const tabId = `${baseId}-tab-${item.id}`;
					const focusStartAttr = isSelected
						? ({ focusgroupstart: '' } as Record<string, string>)
						: {};

					return (
						<button
							key={item.id}
							ref={(el) => {
								if (el) {
									tabRefs.current.set(item.id, el);
								} else {
									tabRefs.current.delete(item.id);
								}
							}}
							id={tabId}
							type="button"
							role="tab"
							aria-selected={isSelected}
							tabIndex={isSelected ? 0 : -1}
							className="ui-tabs__tab"
							onClick={() => onTabChange(item.id)}
							onKeyDown={(event) => handleKeyDown(index, event)}
							{...focusStartAttr}
						>
							{item.icon && (
								<span
									className="ui-tabs__icon"
									aria-hidden="true"
								>
									{item.icon}
								</span>
							)}
							<span className="ui-tabs__label">{item.label}</span>
							{item.badge !== undefined && (
								<span className="ui-tabs__badge font-mono">
									{item.badge}
								</span>
							)}
						</button>
					);
				})}
			</div>

			<div className="ui-tabs__panels">
				{items.map((item) => {
					const isSelected = item.id === activeTabId;
					const tabId = `${baseId}-tab-${item.id}`;

					return (
						<div
							key={item.id}
							ref={(el) => {
								if (el) {
									panelRefs.current.set(item.id, el);
								} else {
									panelRefs.current.delete(item.id);
								}
							}}
							role="tabpanel"
							aria-labelledby={tabId}
							hidden={!isSelected}
							className="ui-tabs__panel"
						>
							<div className="ui-tabs__panel-inner">
								{item.content}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
