'use client';

import { useState, type FormEvent } from 'react';
import { LockKeyhole, Mail, Music2 } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/UI/Button/Button';
import './page.scss';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [validationError, setValidationError] = useState<string | null>(null);
	const { login, isLoggingIn, error } = useAuth();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedEmail = email.trim();

		if (!trimmedEmail || !password) {
			setValidationError('Please enter both your email and password.');
			return;
		}

		setValidationError(null);
		try {
			await login({ email: trimmedEmail, password });
		} catch {
			// Handled by useAuth mutation state
		}
	};

	const activeError = validationError ?? error;

	return (
		<main id="main-content" className="login-page" tabIndex={-1}>
			<section className="login-card animate-fade-up" aria-labelledby="login-title">
				<div className="login-card__header">
					<span className="login-card__logo" aria-hidden="true">
						<Music2 size={24} />
					</span>
					<p className="login-card__eyebrow font-mono">
						{BRAND.adminName}
					</p>
					<h1 id="login-title" className="login-card__title">
						Sign in to Console
					</h1>
					<p className="login-card__subtitle">
						Authorized Armoniq administrators only. Sessions are
						secured with HTTP-only rotating tokens.
					</p>
				</div>

				<form
					className="login-form"
					onSubmit={(event) => void handleSubmit(event)}
					noValidate
				>
					{activeError && (
						<div
							id="login-error"
							className="login-form__alert"
							role="alert"
						>
							{activeError}
						</div>
					)}

					<div className="login-form__field">
						<label htmlFor="admin-email" className="login-form__label">
							Email address
						</label>
						<div className="login-form__input-wrap">
							<Mail
								size={17}
								className="login-form__input-icon"
								aria-hidden="true"
							/>
							<input
								id="admin-email"
								name="email"
								type="email"
								autoComplete="email"
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder="admin@armoniq.com"
								className="login-form__input"
								aria-invalid={activeError ? true : undefined}
								aria-describedby={
									activeError ? 'login-error' : undefined
								}
							/>
						</div>
					</div>

					<div className="login-form__field">
						<label
							htmlFor="admin-password"
							className="login-form__label"
						>
							Password
						</label>
						<div className="login-form__input-wrap">
							<LockKeyhole
								size={17}
								className="login-form__input-icon"
								aria-hidden="true"
							/>
							<input
								id="admin-password"
								name="password"
								type="password"
								autoComplete="current-password"
								required
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder="••••••••••••"
								className="login-form__input"
								aria-invalid={activeError ? true : undefined}
								aria-describedby={
									activeError ? 'login-error' : undefined
								}
							/>
						</div>
					</div>

					<Button
						type="submit"
						variant="primary"
						size="lg"
						fullWidth
						loading={isLoggingIn}
					>
						Sign in to Armoniq Admin
					</Button>
				</form>
			</section>
		</main>
	);
}
