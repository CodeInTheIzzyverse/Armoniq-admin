import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SortableOrderList } from '@/components/UI/SortableOrderList/SortableOrderList';

const ITEMS = [
	{ id: '1', label: 'First Banner' },
	{ id: '2', label: 'Second Banner' },
	{ id: '3', label: 'Third Banner' },
];

describe('SortableOrderList', () => {
	it('reorders items via Move Up and Move Down buttons with boundary states', async () => {
		const user = userEvent.setup();
		const onReorder = vi.fn();

		render(
			<SortableOrderList
				items={ITEMS}
				getItemLabel={(item) => item.label}
				renderItem={(item) => <span>{item.label}</span>}
				onReorder={onReorder}
				ariaLabel="Test reorder list"
			/>,
		);

		expect(
			screen.getByRole('button', { name: 'Move First Banner up' }),
		).toBeDisabled();
		expect(
			screen.getByRole('button', { name: 'Move Third Banner down' }),
		).toBeDisabled();

		await user.click(
			screen.getByRole('button', { name: 'Move First Banner down' }),
		);
		expect(onReorder).toHaveBeenLastCalledWith([
			ITEMS[1],
			ITEMS[0],
			ITEMS[2],
		]);

		await user.click(
			screen.getByRole('button', { name: 'Move Third Banner up' }),
		);
		expect(onReorder).toHaveBeenLastCalledWith([
			ITEMS[0],
			ITEMS[2],
			ITEMS[1],
		]);
	});

	it('supports keyboard grab-move-drop mode and Escape cancellation', async () => {
		const user = userEvent.setup();
		const onReorder = vi.fn();

		render(
			<SortableOrderList
				items={ITEMS}
				getItemLabel={(item) => item.label}
				renderItem={(item) => <span>{item.label}</span>}
				onReorder={onReorder}
				ariaLabel="Keyboard reorder list"
			/>,
		);

		const handle = screen.getByRole('button', {
			name: /Reorder First Banner, position 1 of 3/i,
		});
		handle.focus();

		// Press Space to grab
		await user.keyboard(' ');
		expect(handle).toHaveAttribute('aria-pressed', 'true');
		expect(
			screen.getByText(/Arrows to move · Space to drop · Esc to cancel/i),
		).toBeInTheDocument();

		// Press ArrowDown to move
		await user.keyboard('{ArrowDown}');
		expect(onReorder).toHaveBeenLastCalledWith([
			ITEMS[1],
			ITEMS[0],
			ITEMS[2],
		]);

		// Press Escape to cancel and restore original order
		await user.keyboard('{Escape}');
		expect(handle).toHaveAttribute('aria-pressed', 'false');
		expect(onReorder).toHaveBeenLastCalledWith(ITEMS);

		// Grab second item, move up, and drop with Space
		const secondHandle = screen.getByRole('button', {
			name: /Reorder Second Banner, position 2 of 3/i,
		});
		secondHandle.focus();
		await user.keyboard(' ');
		await user.keyboard('{ArrowUp}');
		expect(onReorder).toHaveBeenLastCalledWith([
			ITEMS[1],
			ITEMS[0],
			ITEMS[2],
		]);
		await user.keyboard(' ');
		expect(secondHandle).toHaveAttribute('aria-pressed', 'false');
	});

	it('handles pointer drag lifecycle, drop commit, pointer cancel, and Escape cancellation cleanly', () => {
		const onReorder = vi.fn();

		const dispatchPointer = (
			target: Element,
			type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
			options: { button?: number; pointerId?: number; clientY?: number },
		) => {
			const evt = new MouseEvent(type, {
				bubbles: true,
				cancelable: true,
				button: options.button ?? 0,
				clientY: options.clientY ?? 0,
			});
			Object.defineProperty(evt, 'pointerId', {
				value: options.pointerId ?? 1,
			});
			fireEvent(target, evt);
		};

		render(
			<SortableOrderList
				items={ITEMS}
				getItemLabel={(item) => item.label}
				renderItem={(item) => <span>{item.label}</span>}
				onReorder={onReorder}
				ariaLabel="Pointer reorder list"
			/>,
		);

		const handle = screen.getByRole('button', {
			name: /Reorder First Banner, position 1 of 3/i,
		});

		// Ignore secondary button
		dispatchPointer(handle, 'pointerdown', {
			button: 2,
			pointerId: 9,
			clientY: 10,
		});
		expect(document.documentElement.classList.contains('is-reordering')).toBe(
			false,
		);

		dispatchPointer(handle, 'pointerdown', {
			button: 0,
			pointerId: 1,
			clientY: 10,
		});
		expect(document.documentElement.classList.contains('is-reordering')).toBe(
			true,
		);

		// Ignore other pointer IDs
		dispatchPointer(handle, 'pointermove', { pointerId: 2, clientY: 90 });

		dispatchPointer(handle, 'pointermove', {
			pointerId: 1,
			clientY: 200,
		});
		fireEvent.keyDown(window, { key: 'Escape' });
		expect(document.documentElement.classList.contains('is-reordering')).toBe(
			false,
		);

		// Pointer up after dragging past last midpoint commits reorder
		dispatchPointer(handle, 'pointerdown', {
			button: 0,
			pointerId: 3,
			clientY: 0,
		});
		dispatchPointer(handle, 'pointermove', {
			pointerId: 3,
			clientY: 500,
		});
		dispatchPointer(handle, 'pointerup', { pointerId: 3, clientY: 500 });
		expect(onReorder).toHaveBeenCalledWith([ITEMS[1], ITEMS[2], ITEMS[0]]);

		// Pointer cancel cleans up gracefully
		dispatchPointer(handle, 'pointerdown', {
			button: 0,
			pointerId: 4,
			clientY: 0,
		});
		dispatchPointer(handle, 'pointercancel', { pointerId: 4 });
		expect(document.documentElement.classList.contains('is-reordering')).toBe(
			false,
		);

		// Pointer up without moving skips reorder
		onReorder.mockClear();
		dispatchPointer(handle, 'pointerdown', {
			button: 0,
			pointerId: 5,
			clientY: 0,
		});
		dispatchPointer(handle, 'pointerup', { pointerId: 5, clientY: 0 });
		expect(onReorder).not.toHaveBeenCalled();
	});

	it('cancels keyboard grab with Escape and respects disabled mode', async () => {
		const user = userEvent.setup();
		const onReorder = vi.fn();

		const { rerender } = render(
			<SortableOrderList
				items={ITEMS}
				getItemLabel={(item) => item.label}
				renderItem={(item) => <span>{item.label}</span>}
				onReorder={onReorder}
				ariaLabel="Escape reorder list"
			/>,
		);

		const secondHandle = screen.getByRole('button', {
			name: /Reorder Second Banner, position 2 of 3/i,
		});
		secondHandle.focus();
		await user.keyboard('{Enter}');
		expect(secondHandle).toHaveAttribute('aria-pressed', 'true');
		await user.keyboard('{ArrowDown}');
		await user.keyboard('{Escape}');
		expect(secondHandle).toHaveAttribute('aria-pressed', 'false');
		expect(onReorder).toHaveBeenLastCalledWith(ITEMS);

		rerender(
			<SortableOrderList
				items={ITEMS}
				getItemLabel={(item) => item.label}
				renderItem={(item) => <span>{item.label}</span>}
				onReorder={onReorder}
				disabled
				ariaLabel="Disabled reorder list"
			/>,
		);
		expect(
			screen.getByRole('button', {
				name: /Reorder First Banner, position 1 of 3/i,
			}),
		).toBeDisabled();
		expect(
			screen.getByRole('button', { name: 'Move First Banner down' }),
		).toBeDisabled();
	});
});
