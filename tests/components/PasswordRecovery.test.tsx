import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ForgotPasswordView } from '@/components/Feature/Auth/PasswordRecovery/ForgotPasswordView';
import { ResetPasswordView } from '@/components/Feature/Auth/PasswordRecovery/ResetPasswordView';
import { authService } from '@/services/api/auth.service';

const pushMock = vi.fn();
let currentParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: pushMock }),
	useSearchParams: () => currentParams,
}));

describe('Password recovery views', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		currentParams = new URLSearchParams();
	});

	it('submits forgot-password request and displays confirmation', async () => {
		const user = userEvent.setup();
		const forgotSpy = vi
			.spyOn(authService, 'forgotPassword')
			.mockResolvedValue({ message: 'Reset link dispatched.' });

		render(<ForgotPasswordView />);

		await user.type(
			screen.getByLabelText(/Email address/i),
			'admin@armoniq.com',
		);
		await user.click(
			screen.getByRole('button', { name: /Send Reset Link/i }),
		);

		await waitFor(() => {
			expect(forgotSpy).toHaveBeenCalledWith('admin@armoniq.com');
		});
		expect(
			await screen.findByText('Reset link dispatched.'),
		).toBeInTheDocument();
	});

	it('validates and submits new password with valid reset params', async () => {
		const user = userEvent.setup();
		currentParams = new URLSearchParams(
			'token=reset-token-123&userId=admin-1',
		);
		const resetSpy = vi
			.spyOn(authService, 'resetPassword')
			.mockResolvedValue({ message: 'Password updated successfully.' });

		render(<ResetPasswordView />);

		await user.type(
			screen.getByLabelText(/^New password$/i),
			'NewSecurePass123!',
		);
		await user.type(
			screen.getByLabelText(/Confirm new password/i),
			'NewSecurePass123!',
		);
		await user.click(
			screen.getByRole('button', { name: /Update Password/i }),
		);

		await waitFor(() => {
			expect(resetSpy).toHaveBeenCalledWith({
				userId: 'admin-1',
				token: 'reset-token-123',
				newPassword: 'NewSecurePass123!',
			});
		});
		expect(
			await screen.findByText('Password updated successfully.'),
		).toBeInTheDocument();
	});

	it('shows invalid link state when token or userId is missing', () => {
		render(<ResetPasswordView />);

		expect(
			screen.getByRole('heading', { name: /Invalid reset link/i }),
		).toBeInTheDocument();
	});
});
