'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
	AlertCircle,
	AlertTriangle,
	ArrowLeft,
	ArrowRight,
	CheckCircle2,
	Eye,
	EyeOff,
	LockKeyhole,
	Music2,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { APP_ROUTES } from '@/constants/routes';
import { Button } from '@/components/UI/Button/Button';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';
import './PasswordRecovery.scss';

const STRONG_PASSWORD_REGEX =
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])[A-Za-z\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]{8,128}$/;

export function ResetPasswordView() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get('token')?.trim() || '';
	const userId = searchParams.get('userId')?.trim() || '';
	const hasValidLink = Boolean(token && userId);

	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setErrorMessage(null);

		if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
			setErrorMessage(
				'Password must be 8–128 characters and include uppercase, lowercase, a number, and a special character.',
			);
			return;
		}

		if (newPassword !== confirmPassword) {
			setErrorMessage('Passwords do not match.');
			return;
		}

		setSubmitting(true);
		try {
			const res = await authService.resetPassword({
				userId,
				token,
				newPassword,
			});
			setSuccessMessage(
				res.message ||
					'Your password has been updated. You can now sign in with your new credentials.',
			);
		} catch (err: unknown) {
			setErrorMessage(
				err instanceof ApiClientError
					? err.message
					: 'This reset link is invalid or has expired. Please request a new one.',
			);
		} finally {
			setSubmitting(false);
		}
	};

	const iconClass = successMessage
		? 'recovery-card__icon--success'
		: hasValidLink
			? 'recovery-card__icon--accent'
			: 'recovery-card__icon--error';

	return (
		<section
			className="recovery-card animate-fade-up"
			aria-labelledby="reset-password-title"
		>
			<div className="recovery-card__header">
				<span className="recovery-card__brand font-mono">
					<Music2 size={14} aria-hidden="true" />
					<span>{BRAND.adminName}</span>
				</span>

				<span
					className={`recovery-card__icon ${iconClass}`}
					aria-hidden="true"
				>
					{successMessage ? (
						<CheckCircle2 size={26} />
					) : hasValidLink ? (
						<LockKeyhole size={26} />
					) : (
						<AlertTriangle size={26} />
					)}
				</span>

				<h1 id="reset-password-title" className="recovery-card__title">
					{successMessage
						? 'Password updated'
						: hasValidLink
							? 'Choose a new password'
							: 'Invalid reset link'}
				</h1>
				<p className="recovery-card__subtitle">
					{successMessage
						? successMessage
						: hasValidLink
							? 'Set a strong new password for your Armoniq administrator account.'
							: 'This password reset link is incomplete or missing required parameters. Request a fresh link below.'}
				</p>
			</div>

			{successMessage && (
				<Button
					type="button"
					variant="primary"
					size="lg"
					fullWidth
					onClick={() => router.push(APP_ROUTES.LOGIN)}
				>
					<span>Sign in to Console</span>
					<ArrowRight size={16} aria-hidden="true" />
				</Button>
			)}

			{!successMessage && !hasValidLink && (
				<Button
					type="button"
					variant="primary"
					size="lg"
					fullWidth
					onClick={() => router.push(APP_ROUTES.FORGOT_PASSWORD)}
				>
					<span>Request New Reset Link</span>
					<ArrowRight size={16} aria-hidden="true" />
				</Button>
			)}

			{!successMessage && hasValidLink && (
				<form
					className="recovery-form"
					onSubmit={(event) => void handleSubmit(event)}
					noValidate
				>
					{errorMessage && (
						<div
							className="recovery-form__alert recovery-form__alert--error"
							role="alert"
						>
							<AlertCircle size={16} aria-hidden="true" />
							<span>{errorMessage}</span>
						</div>
					)}

					<div className="recovery-form__field">
						<label
							htmlFor="reset-new-password"
							className="recovery-form__label"
						>
							New password
						</label>
						<div className="recovery-form__input-wrap">
							<LockKeyhole
								size={17}
								className="recovery-form__input-icon"
								aria-hidden="true"
							/>
							<input
								id="reset-new-password"
								type={showPassword ? 'text' : 'password'}
								required
								autoComplete="new-password"
								placeholder="Enter new password"
								value={newPassword}
								onChange={(event) =>
									setNewPassword(event.target.value)
								}
								className="recovery-form__input recovery-form__input--with-toggle"
							/>
							<button
								type="button"
								className="recovery-form__toggle"
								onClick={() => setShowPassword((prev) => !prev)}
								aria-label={
									showPassword
										? 'Hide password'
										: 'Show password'
								}
							>
								{showPassword ? (
									<EyeOff size={17} aria-hidden="true" />
								) : (
									<Eye size={17} aria-hidden="true" />
								)}
							</button>
						</div>
						<p className="recovery-form__hint">
							Minimum 8 characters with uppercase, lowercase,
							number, and special character.
						</p>
					</div>

					<div className="recovery-form__field">
						<label
							htmlFor="reset-confirm-password"
							className="recovery-form__label"
						>
							Confirm new password
						</label>
						<div className="recovery-form__input-wrap">
							<LockKeyhole
								size={17}
								className="recovery-form__input-icon"
								aria-hidden="true"
							/>
							<input
								id="reset-confirm-password"
								type={showPassword ? 'text' : 'password'}
								required
								autoComplete="new-password"
								placeholder="Repeat new password"
								value={confirmPassword}
								onChange={(event) =>
									setConfirmPassword(event.target.value)
								}
								className="recovery-form__input"
							/>
						</div>
					</div>

					<Button
						type="submit"
						variant="primary"
						size="lg"
						fullWidth
						loading={submitting}
					>
						<span>Update Password</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Button>
				</form>
			)}

			{!successMessage && (
				<div className="recovery-card__footer">
					<Link
						href={APP_ROUTES.LOGIN}
						className="recovery-card__back-link"
					>
						<ArrowLeft size={15} aria-hidden="true" />
						<span>Back to Sign In</span>
					</Link>
				</div>
			)}
		</section>
	);
}
