import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tabs } from '@/components/UI/Tabs/Tabs';

function TabsHarness() {
	const [active, setActive] = useState('one');
	return (
		<Tabs
			ariaLabel="Sample sections"
			activeTabId={active}
			onTabChange={setActive}
			items={[
				{ id: 'one', label: 'First Tab', badge: 2, content: <p>Panel One Content</p> },
				{ id: 'two', label: 'Second Tab', content: <p>Panel Two Content</p> },
				{ id: 'three', label: 'Third Tab', content: <p>Panel Three Content</p> },
			]}
		/>
	);
}

describe('Tabs component', () => {
	it('renders accessible tablist/tabpanel semantics, keyboard navigation, and beforematch sync', async () => {
		const user = userEvent.setup();
		render(<TabsHarness />);

		const tab1 = screen.getByRole('tab', { name: /First Tab/i });
		const tab2 = screen.getByRole('tab', { name: /Second Tab/i });
		const tab3 = screen.getByRole('tab', { name: /Third Tab/i });

		expect(tab1).toHaveAttribute('aria-selected', 'true');
		expect(tab1).not.toHaveAttribute('aria-controls');
		expect(tab2).toHaveAttribute('aria-selected', 'false');

		// ArrowRight moves selection and focus
		tab1.focus();
		await user.keyboard('{ArrowRight}');
		expect(tab2).toHaveAttribute('aria-selected', 'true');
		expect(tab2).toHaveFocus();

		// End jumps to last tab, Home jumps back to first, ArrowLeft wraps
		await user.keyboard('{End}');
		expect(tab3).toHaveAttribute('aria-selected', 'true');

		await user.keyboard('{Home}');
		expect(tab1).toHaveAttribute('aria-selected', 'true');

		await user.keyboard('{ArrowLeft}');
		expect(tab3).toHaveAttribute('aria-selected', 'true');

		// Find-in-page beforematch activates hidden panel
		const panels = screen.getAllByRole('tabpanel', { hidden: true });
		fireEvent(panels[1]!, new Event('beforematch'));
		expect(tab2).toHaveAttribute('aria-selected', 'true');
	});
});
