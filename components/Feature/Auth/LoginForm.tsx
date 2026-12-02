'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import {
	AlertCircle,
	Clock,
	Eye,
	EyeOff,
	Info,
	LockKeyhole,
	Mail,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import { sanitizeRedirectPath } from '@/lib/auth-redirect';
import {
	loginSchema,
	type LoginFormValues,
} from '@/lib/validations/auth.schema';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/UI/Button/Button';
import './LoginForm.scss';

export interface LoginFormProps {
	redirectTo?: string | null;
	reason?: string | null;
}

export function LoginForm({ redirectTo, reason }: LoginFormProps) {
	const router = useRouter();
	const [showPassword, setShowPassword] = useState(false);
	const {
		login,
		isLoggingIn,
		isAuthenticated,
		isAdmin,
		error: apiError,
	} = useAuth();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		mode: 'onTouched',
		reValidateMode: 'onChange',
		defaultValues: {
			email: '',
			password: '',
		},
	});

	useEffect(() => {
		if (isAuthenticated && isAdmin) {
			router.replace(sanitizeRedirectPath(redirectTo));
		}
	}, [isAuthenticated, isAdmin, redirectTo, router]);

	const onSubmit = async (values: LoginFormValues) => {
		try {
			await login({
				credentials: {
					email: values.email.trim(),
					password: values.password,
				},
				redirectTo,
			});
		} catch {
			// API error message is exposed through useAuth().error
		}
	};

	const emailError = errors.email?.message;
	const passwordError = errors.password?.message;

	return (
		<form
			className="auth-login-form"
			onSubmit={(event) => void handleSubmit(onSubmit)(event)}
			noValidate
		>
			{reason === 'expired' && !apiError && (
				<div
					className="auth-login-form__banner auth-login-form__banner--warning"
					role="alert"
				>
					<Clock size={16} aria-hidden="true" />
					<span>
						Your session expired for security reasons. Please sign
						in again.
					</span>
				</div>
			)}

			{reason === 'signed_out' && !apiError && (
				<output className="auth-login-form__banner auth-login-form__banner--info">
					<Info size={16} aria-hidden="true" />
					<span>You have been signed out safely.</span>
				</output>
			)}

			{apiError && (
				<div
					id="login-api-error"
					className="auth-login-form__banner auth-login-form__banner--error"
					role="alert"
				>
					<AlertCircle size={16} aria-hidden="true" />
					<span>{apiError}</span>
				</div>
			)}

			<div className="auth-login-form__field">
				<label htmlFor="email" className="auth-login-form__label">
					Email address
				</label>
				<div className="auth-login-form__input-wrap">
					<Mail
						size={17}
						className="auth-login-form__input-icon"
						aria-hidden="true"
					/>
					<input
						id="email"
						type="email"
						autoComplete="username"
						spellCheck={false}
						enterKeyHint="next"
						required
						placeholder="admin@armoniq.com"
						className="auth-login-form__input"
						aria-invalid={emailError ? 'true' : 'false'}
						aria-describedby={
							emailError ? 'email-error' : undefined
						}
						{...register('email')}
					/>
				</div>
				{emailError && (
					<p id="email-error" className="auth-login-form__error">
						<AlertCircle size={14} aria-hidden="true" />
						<span>{emailError}</span>
					</p>
				)}
			</div>

			<div className="auth-login-form__field">
				<div className="auth-login-form__label-row">
					<label htmlFor="password" className="auth-login-form__label">
						Password
					</label>
					<Link
						href={APP_ROUTES.FORGOT_PASSWORD}
						className="auth-login-form__forgot-link"
					>
						Forgot password?
					</Link>
				</div>
				<div className="auth-login-form__input-wrap">
					<LockKeyhole
						size={17}
						className="auth-login-form__input-icon"
						aria-hidden="true"
					/>
					<input
						id="password"
						type={showPassword ? 'text' : 'password'}
						autoComplete="current-password"
						enterKeyHint="done"
						required
						placeholder="Enter your password"
						className="auth-login-form__input auth-login-form__input--with-toggle"
						aria-invalid={passwordError ? 'true' : 'false'}
						aria-describedby={
							passwordError ? 'password-error' : undefined
						}
						{...register('password')}
					/>
					<button
						type="button"
						className="auth-login-form__toggle-password"
						onClick={() => setShowPassword((prev) => !prev)}
						aria-pressed={showPassword}
						aria-label={
							showPassword ? 'Hide password' : 'Show password'
						}
					>
						{showPassword ? (
							<EyeOff size={17} aria-hidden="true" />
						) : (
							<Eye size={17} aria-hidden="true" />
						)}
					</button>
				</div>
				{passwordError && (
					<p id="password-error" className="auth-login-form__error">
						<AlertCircle size={14} aria-hidden="true" />
						<span>{passwordError}</span>
					</p>
				)}
			</div>

			<Button
				type="submit"
				variant="primary"
				size="lg"
				fullWidth
				loading={isLoggingIn}
			>
				Sign In
			</Button>
		</form>
	);
}
