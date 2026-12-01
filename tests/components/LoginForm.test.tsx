import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query-client';
import { LoginForm } from '@/components/Feature/Auth/LoginForm';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		replace: mockReplace,
		push: vi.fn(),
	}),
}));

describe('LoginForm', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		mockReplace.mockReset();
		useAuthStore.setState({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it('renders accessible autofill attributes, deferred validation, and password toggle', async () => {
		const user = userEvent.setup();
		const queryClient = createQueryClient();

		render(
			<QueryClientProvider client={queryClient}>
				<LoginForm reason="expired" />
			</QueryClientProvider>,
		);

		expect(
			screen.getByText(/Your session expired for security reasons/i),
		).toBeInTheDocument();

		const emailInput = screen.getByLabelText(/Email address/i);
		const passwordInput = screen.getByLabelText(/^Password$/i);

		expect(emailInput).toHaveAttribute('autocomplete', 'username');
		expect(emailInput).toHaveAttribute('aria-invalid', 'false');
		expect(passwordInput).toHaveAttribute(
			'autocomplete',
			'current-password',
		);
		expect(passwordInput).toHaveAttribute('aria-invalid', 'false');
		expect(passwordInput).toHaveAttribute('type', 'password');

		// Toggle password visibility
		const toggleBtn = screen.getByRole('button', {
			name: /Show password/i,
		});
		expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
		await user.click(toggleBtn);
		expect(passwordInput).toHaveAttribute('type', 'text');
		expect(
			screen.getByRole('button', { name: /Hide password/i }),
		).toHaveAttribute('aria-pressed', 'true');

		// Submit empty form triggers validation messages and aria-describedby
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		expect(
			await screen.findByText(/Please enter your email address/i),
		).toBeInTheDocument();
		expect(
			await screen.findByText(/Please enter your password/i),
		).toBeInTheDocument();
		expect(emailInput).toHaveAttribute('aria-invalid', 'true');
		expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');
	});

	it('submits valid credentials and redirects to sanitized target path', async () => {
		const user = userEvent.setup();
		const queryClient = createQueryClient();

		const loginSpy = vi.spyOn(authService, 'login').mockResolvedValue({
			id: 'admin-1',
			firstName: 'Isabella',
			lastName: 'Bedoya',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
			accessTokenExpiresIn: 900,
			refreshTokenExpiresIn: 604800,
		});

		render(
			<QueryClientProvider client={queryClient}>
				<LoginForm redirectTo="/orders" reason="signed_out" />
			</QueryClientProvider>,
		);

		expect(
			screen.getByText(/You have been signed out safely/i),
		).toBeInTheDocument();

		await user.type(
			screen.getByLabelText(/Email address/i),
			'admin@armoniq.com',
		);
		await user.type(screen.getByLabelText(/^Password$/i), 'AdminPass123!');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		await waitFor(() => {
			expect(loginSpy).toHaveBeenCalledWith({
				email: 'admin@armoniq.com',
				password: 'AdminPass123!',
			});
			expect(mockReplace).toHaveBeenCalledWith('/orders');
		});
	});

	it('displays API error alert when authentication fails', async () => {
		const user = userEvent.setup();
		const queryClient = createQueryClient();

		vi.spyOn(authService, 'login').mockRejectedValue(
			new ApiClientError({
				message: 'Invalid email or password',
				statusCode: 401,
			}),
		);

		render(
			<QueryClientProvider client={queryClient}>
				<LoginForm />
			</QueryClientProvider>,
		);

		await user.type(
			screen.getByLabelText(/Email address/i),
			'admin@armoniq.com',
		);
		await user.type(screen.getByLabelText(/^Password$/i), 'WrongPass123!');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		expect(
			await screen.findByText('Invalid email or password'),
		).toBeInTheDocument();
	});
});
