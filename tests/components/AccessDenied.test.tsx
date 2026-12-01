import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AccessDenied } from '@/components/UI/AccessDenied/AccessDenied';

describe('AccessDenied component', () => {
	it('renders 403 forbidden details, role metadata, and sign-out action', async () => {
		const user = userEvent.setup();
		const onSignOut = vi.fn();

		render(
			<AccessDenied
				userEmail="customer@armoniq.com"
				currentRole="CLIENT"
				onSignOut={onSignOut}
			/>,
		);

		expect(screen.getByText(/HTTP 403/i)).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Access Restricted/i }),
		).toBeInTheDocument();
		expect(screen.getByText('customer@armoniq.com')).toBeInTheDocument();
		expect(screen.getByText('CLIENT')).toBeInTheDocument();
		expect(screen.getByText('ADMIN')).toBeInTheDocument();

		const signOutBtn = screen.getByRole('button', {
			name: /Sign out & switch account/i,
		});
		await user.click(signOutBtn);
		expect(onSignOut).toHaveBeenCalledTimes(1);

		expect(
			screen.getByRole('link', { name: /Back to Admin Login/i }),
		).toHaveAttribute('href', '/login');
	});
});
