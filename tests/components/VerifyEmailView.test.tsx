import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VerifyEmailView } from '@/components/Feature/Auth/VerifyEmailView/VerifyEmailView';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';

const pushMock = vi.fn();
let currentParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: pushMock }),
	useSearchParams: () => currentParams,
}));

describe('VerifyEmailView', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		currentParams = new URLSearchParams();
	});

	it('verifies token and userId automatically and navigates to login', async () => {
		const user = userEvent.setup();
		currentParams = new URLSearchParams(
			'token=valid-token-123&userId=user-abc',
		);
		const verifySpy = vi
			.spyOn(authService, 'verifyEmail')
			.mockResolvedValue({ message: 'Email verified successfully.' });

		render(<VerifyEmailView />);

		await waitFor(() => {
			expect(verifySpy).toHaveBeenCalledWith(
				'valid-token-123',
				'user-abc',
			);
		});

		expect(
			await screen.findByRole('heading', { name: /Email verified/i }),
		).toBeInTheDocument();
		expect(
			screen.getByText('Email verified successfully.'),
		).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Sign in to Console/i }),
		);
		expect(pushMock).toHaveBeenCalledWith('/login');
	});

	it('shows error state and allows resending verification email when token fails', async () => {
		const user = userEvent.setup();
		currentParams = new URLSearchParams('token=expired&userId=user-abc');
		vi.spyOn(authService, 'verifyEmail').mockRejectedValue(
			new ApiClientError({
				message: 'Invalid or expired verification token.',
				statusCode: 400,
			}),
		);
		const resendSpy = vi
			.spyOn(authService, 'resendVerification')
			.mockResolvedValue({ message: 'Verification email resent.' });

		render(<VerifyEmailView />);

		expect(
			await screen.findByText('Invalid or expired verification token.'),
		).toBeInTheDocument();

		await user.type(
			screen.getByLabelText(/Need a new verification link/i),
			'admin@armoniq.com',
		);
		await user.click(screen.getByRole('button', { name: /Resend/i }));

		await waitFor(() => {
			expect(resendSpy).toHaveBeenCalledWith('admin@armoniq.com');
		});
		expect(
			await screen.findByText('Verification email resent.'),
		).toBeInTheDocument();
	});

	it('displays missing-parameters error without calling the API', () => {
		const verifySpy = vi.spyOn(authService, 'verifyEmail');

		render(<VerifyEmailView />);

		expect(verifySpy).not.toHaveBeenCalled();
		expect(
			screen.getByRole('heading', {
				name: /Verification could not be completed/i,
			}),
		).toBeInTheDocument();
	});
});
