import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { useAuthStore } from '@/store/auth.store';

describe('PermissionGate', () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
	});

	it('renders children when user has required permission, anyOf, and allOf', () => {
		useAuthStore.getState().setSession({
			id: 'admin-1',
			firstName: 'Admin',
			lastName: 'User',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
		});

		render(
			<PermissionGate
				permission={ADMIN_PERMISSIONS.PRODUCTS_MANAGE}
				anyOf={[ADMIN_PERMISSIONS.ORDERS_MANAGE]}
				allOf={[
					ADMIN_PERMISSIONS.DASHBOARD_VIEW,
					ADMIN_PERMISSIONS.SETTINGS_MANAGE,
				]}
			>
				<button type="button">Create Product</button>
			</PermissionGate>,
		);

		expect(
			screen.getByRole('button', { name: 'Create Product' }),
		).toBeInTheDocument();
	});

	it('hides children or renders fallback when unauthorized in hide mode', () => {
		useAuthStore.getState().setSession({
			id: 'client-1',
			firstName: 'Client',
			lastName: 'User',
			email: 'client@armoniq.com',
			role: 'CLIENT',
		});

		render(
			<PermissionGate
				permission={ADMIN_PERMISSIONS.SETTINGS_MANAGE}
				fallback={<p>Restricted action</p>}
			>
				<button type="button">Save Settings</button>
			</PermissionGate>,
		);

		expect(
			screen.queryByRole('button', { name: 'Save Settings' }),
		).not.toBeInTheDocument();
		expect(screen.getByText('Restricted action')).toBeInTheDocument();
	});

	it('blocks clicks and keyboard activation in disable mode when unauthorized', async () => {
		const user = userEvent.setup();
		const handleClick = vi.fn();

		render(
			<PermissionGate
				permission={ADMIN_PERMISSIONS.BLOG_MANAGE}
				mode="disable"
				disabledReason="Requires blog management permission"
			>
				<button type="button" onClick={handleClick}>
					Delete Post
				</button>
			</PermissionGate>,
		);

		const lockedContainer = screen
			.getByRole('button', { name: 'Delete Post' })
			.closest('[data-permission-locked="true"]');
		expect(lockedContainer).toHaveAttribute('aria-disabled', 'true');
		expect(
			screen.getByText('Requires blog management permission'),
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Delete Post' }));
		expect(handleClick).not.toHaveBeenCalled();

		const btn = screen.getByRole('button', { name: 'Delete Post' });
		btn.focus();
		await user.keyboard('{Enter}');
		await user.keyboard(' ');
		expect(handleClick).not.toHaveBeenCalled();
	});
});
