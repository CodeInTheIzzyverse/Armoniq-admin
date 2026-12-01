'use client';

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent,
	type ReactNode,
} from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { reorderArray } from '@/lib/reorder';
import './SortableOrderList.scss';

export interface SortableOrderListProps<T extends { id: string }> {
	items: readonly T[];
	getItemLabel: (item: T) => string;
	renderItem: (item: T, index: number) => ReactNode;
	onReorder: (nextItems: T[]) => void;
	disabled?: boolean;
	ariaLabel: string;
}

interface PointerDragState {
	pointerId: number;
	fromIndex: number;
	startY: number;
	currentDeltaY: number;
	dropIndex: number | null;
}

interface KeyboardGrabState<T> {
	itemId: string;
	originalItems: T[];
	currentIndex: number;
}

export function SortableOrderList<T extends { id: string }>({
	items,
	getItemLabel,
	renderItem,
	onReorder,
	disabled = false,
	ariaLabel,
}: SortableOrderListProps<T>) {
	const listRef = useRef<HTMLOListElement>(null);
	const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
	const dragRef = useRef<PointerDragState | null>(null);

	const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
	const [dragOffsetY, setDragOffsetY] = useState(0);
	const [keyboardGrab, setKeyboardGrab] = useState<KeyboardGrabState<T> | null>(
		null,
	);
	const [liveAnnouncement, setLiveAnnouncement] = useState('');

	const announce = useCallback((message: string) => {
		setLiveAnnouncement('');
		window.setTimeout(() => {
			setLiveAnnouncement(message);
		}, 20);
	}, []);

	const clearDropMarker = useCallback(() => {
		const list = listRef.current;
		if (!list) {
			return;
		}
		delete list.dataset.drop;
		list.style.removeProperty('--drop-x');
		list.style.removeProperty('--drop-y');
		list.style.removeProperty('--drop-w');
		list.style.removeProperty('--drop-h');
	}, []);

	const updateDropMarker = useCallback(
		(fromIndex: number, dropSlot: number | null) => {
			const list = listRef.current;
			if (
				!list ||
				dropSlot === null ||
				dropSlot === fromIndex ||
				dropSlot === fromIndex + 1
			) {
				clearDropMarker();
				return;
			}

			const listRect = list.getBoundingClientRect();
			const prevNode =
				dropSlot > 0 ? itemRefs.current[dropSlot - 1] : null;
			const nextNode =
				dropSlot < items.length ? itemRefs.current[dropSlot] : null;

			let markerY = listRect.top;
			if (prevNode && nextNode) {
				const prevRect = prevNode.getBoundingClientRect();
				const nextRect = nextNode.getBoundingClientRect();
				markerY = (prevRect.bottom + nextRect.top) / 2;
			} else if (nextNode) {
				markerY = nextNode.getBoundingClientRect().top - 4;
			} else if (prevNode) {
				markerY = prevNode.getBoundingClientRect().bottom + 4;
			}

			list.dataset.drop = 'true';
			list.style.setProperty('--drop-x', `${listRect.left}px`);
			list.style.setProperty('--drop-y', `${markerY}px`);
			list.style.setProperty('--drop-w', `${listRect.width}px`);
			list.style.setProperty('--drop-h', '3px');
		},
		[clearDropMarker, items.length],
	);

	const computeDropSlot = useCallback(
		(clientY: number): number => {
			const list = listRef.current;
			if (!list) {
				return 0;
			}
			const listRect = list.getBoundingClientRect();
			const clampedClientY = Math.max(
				listRect.top,
				Math.min(clientY, listRect.bottom),
			);
			const pointerInList =
				clampedClientY - listRect.top - list.clientTop + list.scrollTop;

			for (let idx = 0; idx < items.length; idx += 1) {
				const el = itemRefs.current[idx];
				if (!el) {
					continue;
				}
				const midpoint = el.offsetTop + el.offsetHeight / 2;
				if (pointerInList < midpoint) {
					return idx;
				}
			}

			return items.length;
		},
		[items.length],
	);

	const finishPointerDrag = useCallback(
		(commit: boolean) => {
			const active = dragRef.current;
			dragRef.current = null;
			setDraggingIndex(null);
			setDragOffsetY(0);
			clearDropMarker();
			document.documentElement.classList.remove('is-reordering');

			if (!active) {
				return;
			}

			if (!commit) {
				const label = items[active.fromIndex]
					? getItemLabel(items[active.fromIndex]!)
					: 'Item';
				announce(`Reordering cancelled for ${label}.`);
				return;
			}

			const { fromIndex, dropIndex } = active;
			if (
				dropIndex === null ||
				dropIndex === fromIndex ||
				dropIndex === fromIndex + 1
			) {
				return;
			}

			const targetIndex =
				dropIndex > fromIndex ? dropIndex - 1 : dropIndex;
			const nextItems = reorderArray(items, fromIndex, targetIndex);
			const movedItem = items[fromIndex];
			onReorder(nextItems);
			if (movedItem) {
				announce(
					`${getItemLabel(movedItem)} moved to position ${targetIndex + 1} of ${items.length}.`,
				);
			}
		},
		[announce, clearDropMarker, getItemLabel, items, onReorder],
	);

	useEffect(() => {
		if (draggingIndex === null) {
			return;
		}
		const handleKeyDown = (event: globalThis.KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				finishPointerDrag(false);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
			document.documentElement.classList.remove('is-reordering');
		};
	}, [draggingIndex, finishPointerDrag]);

	const handlePointerDown = (
		index: number,
		event: PointerEvent<HTMLButtonElement>,
	) => {
		if (
			disabled ||
			(typeof event.button === 'number' && event.button !== 0) ||
			dragRef.current
		) {
			return;
		}
		event.preventDefault();
		const target = event.currentTarget;
		if (typeof target.setPointerCapture === 'function') {
			try {
				target.setPointerCapture(event.pointerId);
			} catch {
				// Ignore capture errors in synthetic test events
			}
		}

		dragRef.current = {
			pointerId: event.pointerId,
			fromIndex: index,
			startY: event.clientY,
			currentDeltaY: 0,
			dropIndex: index,
		};
		setDraggingIndex(index);
		setDragOffsetY(0);
		document.documentElement.classList.add('is-reordering');
	};

	const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
		const active = dragRef.current;
		if (!active || active.pointerId !== event.pointerId) {
			return;
		}
		const deltaY = event.clientY - active.startY;
		active.currentDeltaY = deltaY;
		const dropSlot = computeDropSlot(event.clientY);
		active.dropIndex = dropSlot;
		setDragOffsetY(deltaY);
		updateDropMarker(active.fromIndex, dropSlot);
	};

	const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
		const active = dragRef.current;
		if (!active || active.pointerId !== event.pointerId) {
			return;
		}
		finishPointerDrag(true);
	};

	const handlePointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
		const active = dragRef.current;
		if (!active || active.pointerId !== event.pointerId) {
			return;
		}
		finishPointerDrag(false);
	};

	const handleMoveStep = (fromIndex: number, direction: -1 | 1) => {
		if (disabled) {
			return;
		}
		const targetIndex = fromIndex + direction;
		if (targetIndex < 0 || targetIndex >= items.length) {
			return;
		}
		const moved = items[fromIndex];
		const nextItems = reorderArray(items, fromIndex, targetIndex);
		onReorder(nextItems);
		if (moved) {
			announce(
				`${getItemLabel(moved)} moved ${direction === -1 ? 'up' : 'down'} to position ${targetIndex + 1} of ${items.length}.`,
			);
		}
	};

	const handleHandleKeyDown = (
		index: number,
		event: KeyboardEvent<HTMLButtonElement>,
	) => {
		if (disabled) {
			return;
		}
		const item = items[index];
		if (!item) {
			return;
		}

		if (event.key === ' ' || event.key === 'Enter') {
			event.preventDefault();
			if (keyboardGrab?.itemId === item.id) {
				setKeyboardGrab(null);
				announce(
					`${getItemLabel(item)} dropped at position ${index + 1} of ${items.length}.`,
				);
			} else {
				setKeyboardGrab({
					itemId: item.id,
					originalItems: [...items],
					currentIndex: index,
				});
				announce(
					`Grabbed ${getItemLabel(item)} at position ${index + 1} of ${items.length}. Use Up and Down arrows to move, Space to drop, Escape to cancel.`,
				);
			}
			return;
		}

		if (!keyboardGrab || keyboardGrab.itemId !== item.id) {
			return;
		}

		if (event.key === 'Escape') {
			event.preventDefault();
			onReorder(keyboardGrab.originalItems);
			setKeyboardGrab(null);
			announce(`Reordering cancelled for ${getItemLabel(item)}.`);
			return;
		}

		if (event.key === 'ArrowUp' && index > 0) {
			event.preventDefault();
			const nextItems = reorderArray(items, index, index - 1);
			onReorder(nextItems);
			setKeyboardGrab((prev) =>
				prev ? { ...prev, currentIndex: index - 1 } : null,
			);
			announce(
				`${getItemLabel(item)} moved up to position ${index} of ${items.length}.`,
			);
		} else if (event.key === 'ArrowDown' && index < items.length - 1) {
			event.preventDefault();
			const nextItems = reorderArray(items, index, index + 1);
			onReorder(nextItems);
			setKeyboardGrab((prev) =>
				prev ? { ...prev, currentIndex: index + 1 } : null,
			);
			announce(
				`${getItemLabel(item)} moved down to position ${index + 2} of ${items.length}.`,
			);
		}
	};

	return (
		<div className="sortable-order-wrapper">
			<div
				className="visually-hidden"
				role="status"
				aria-live="polite"
			>
				{liveAnnouncement}
			</div>

			<ol
				ref={listRef}
				className="sortable-order-list"
				aria-label={ariaLabel}
			>
				{items.map((item, index) => {
					const label = getItemLabel(item);
					const isDragging = draggingIndex === index;
					const isGrabbed = keyboardGrab?.itemId === item.id;

					return (
						<li
							key={item.id}
							ref={(el) => {
								itemRefs.current[index] = el;
							}}
							className={`sortable-order-item ${
								isDragging ? 'sortable-order-item--dragging' : ''
							} ${isGrabbed ? 'sortable-order-item--grabbed' : ''}`}
							style={
								isDragging
									? { translate: `0 ${dragOffsetY}px` }
									: undefined
							}
						>
							<div className="sortable-order-item__controls">
								<button
									type="button"
									className="sortable-order-handle"
									disabled={disabled}
									aria-pressed={isGrabbed}
									aria-label={`Reorder ${label}, position ${index + 1} of ${items.length}`}
									title="Drag or press Space then Arrow keys to reorder"
									onPointerDown={(e) =>
										handlePointerDown(index, e)
									}
									onPointerMove={handlePointerMove}
									onPointerUp={handlePointerUp}
									onPointerCancel={handlePointerCancel}
									onKeyDown={(e) =>
										handleHandleKeyDown(index, e)
									}
									onBlur={() => {
										if (isGrabbed) {
											setKeyboardGrab(null);
										}
									}}
								>
									<GripVertical
										size={18}
										aria-hidden="true"
									/>
								</button>

								<span
									className="sortable-order-badge font-mono"
									aria-hidden="true"
								>
									#{index + 1}
								</span>

								<div className="sortable-order-item__step-btns">
									<button
										type="button"
										className="sortable-order-step-btn"
										disabled={disabled || index === 0}
										aria-label={`Move ${label} up`}
										onClick={() =>
											handleMoveStep(index, -1)
										}
									>
										<ArrowUp
											size={14}
											aria-hidden="true"
										/>
									</button>
									<button
										type="button"
										className="sortable-order-step-btn"
										disabled={
											disabled ||
											index === items.length - 1
										}
										aria-label={`Move ${label} down`}
										onClick={() => handleMoveStep(index, 1)}
									>
										<ArrowDown
											size={14}
											aria-hidden="true"
										/>
									</button>
								</div>
							</div>

							<div className="sortable-order-item__content">
								{renderItem(item, index)}
								{isGrabbed && (
									<span
										className="sortable-order-item__hint"
										aria-hidden="true"
									>
										Arrows to move · Space to drop · Esc to
										cancel
									</span>
								)}
							</div>
						</li>
					);
				})}
			</ol>
		</div>
	);
}
