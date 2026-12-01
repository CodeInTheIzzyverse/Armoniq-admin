import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query-client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { Sidebar } from '@/components/Layout/Navbar/Sidebar';
import { AdminHeader } from '@/components/Layout/Header/AdminHeader';
import { AdminFooter } from '@/components/Layout/Footer/AdminFooter';
import { MobileDrawer } from '@/components/Layout/MobileMenu/MobileDrawer';
import { AdminShell } from '@/components/Layout/AdminShell/AdminShell';
import { Button } from '@/components/UI/Button/Button';
import { ToastContainer } from '@/components/UI/Toast/ToastContainer';

const mockReplace = vi.fn();
let mockPathname = '/dashboard';

vi.mock('next/navigation', () => ({
	usePathname: () => mockPathname,
	useRouter: () => ({
		replace: mockReplace,
		push: vi.fn(),
	}),
}));

describe('Admin Layout Components', () => {
	beforeEach(() => {
		mockReplace.mockReset();
		mockPathname = '/dashboard';
		useAuthStore.setState({
			user: {
				id: 'admin-1',
				firstName: 'Isabella',
				lastName: 'Bedoya',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			status: 'authenticated',
			error: null,
		});
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it('renders Sidebar with active page indicator and collapses on toggle', async () => {
		const user = userEvent.setup();
		render(<Sidebar />);

		const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
		expect(dashboardLink).toHaveAttribute('aria-current', 'page');

		const collapseBtn = screen.getByRole('button', {
			name: /Collapse sidebar/i,
		});
		await user.click(collapseBtn);

		expect(useUiStore.getState().sidebarCollapsed).toBe(true);
		expect(
			screen.getByRole('button', { name: /Expand sidebar/i }),
		).toBeInTheDocument();
	});

	it('renders AdminHeader with page metadata, theme toggle, mobile drawer trigger, and user info', async () => {
		const user = userEvent.setup();
		mockPathname = '/products';
		const queryClient = createQueryClient();

		render(
			<QueryClientProvider client={queryClient}>
				<AdminHeader />
			</QueryClientProvider>,
		);

		expect(screen.getByText('Products')).toBeInTheDocument();
		expect(screen.getByText('Isabella Bedoya')).toBeInTheDocument();
		expect(screen.getByText('IB')).toBeInTheDocument();

		const themeBtn = screen.getByRole('button', { name: /Switch theme/i });
		await user.click(themeBtn);
		expect(useUiStore.getState().theme).toBe('light');

		const menuBtn = screen.getByRole('button', {
			name: /Open navigation menu/i,
		});
		await user.click(menuBtn);
		expect(useUiStore.getState().mobileDrawerOpen).toBe(true);
	});

	it('renders MobileDrawer and AdminFooter cleanly', async () => {
		const user = userEvent.setup();
		useUiStore.setState({ mobileDrawerOpen: true });

		render(
			<>
				<MobileDrawer />
				<AdminFooter />
			</>,
		);

		const closeBtn = screen.getByRole('button', {
			name: /Close navigation menu/i,
		});
		await user.click(closeBtn);
		expect(useUiStore.getState().mobileDrawerOpen).toBe(false);
		expect(
			screen.getByText(/Studio & Ecommerce Control Center/i),
		).toBeInTheDocument();
	});

	it('renders AdminShell with skip link for authenticated ADMIN and AccessDenied for CLIENT', () => {
		const queryClient = createQueryClient();
		const { rerender } = render(
			<QueryClientProvider client={queryClient}>
				<AdminShell>
					<h1>Dashboard Content</h1>
				</AdminShell>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('link', { name: /Skip to main content/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: 'Dashboard Content' }),
		).toBeInTheDocument();

		act(() => {
			useAuthStore.getState().setSession({
				id: 'client-1',
				firstName: 'Regular',
				lastName: 'User',
				email: 'client@armoniq.com',
				role: 'CLIENT',
			});
		});

		rerender(
			<QueryClientProvider client={queryClient}>
				<AdminShell>
					<h1>Dashboard Content</h1>
				</AdminShell>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('heading', { name: /Access Restricted/i }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole('heading', { name: 'Dashboard Content' }),
		).not.toBeInTheDocument();
	});

	it('renders Button states and ToastContainer dismissal', async () => {
		const user = userEvent.setup();
		useUiStore.getState().addToast({
			title: 'Settings saved',
			description: 'Branding updated.',
			variant: 'success',
		});

		render(
			<>
				<Button loading>Saving</Button>
				<ToastContainer />
			</>,
		);

		const btn = screen.getByRole('button', { name: 'Saving' });
		expect(btn).toBeDisabled();
		expect(btn).toHaveAttribute('aria-busy', 'true');

		expect(screen.getByText('Settings saved')).toBeInTheDocument();
		await user.click(
			screen.getByRole('button', {
				name: /Dismiss notification: Settings saved/i,
			}),
		);
		expect(screen.queryByText('Settings saved')).not.toBeInTheDocument();
	});
});
