import { describe, expect, it } from 'vitest';
import { loginSchema } from '@/lib/validations/auth.schema';

describe('loginSchema', () => {
	it('accepts valid credentials and trims email whitespace', () => {
		const result = loginSchema.safeParse({
			email: '  admin@armoniq.com  ',
			password: 'Password123!',
		});

		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.email).toBe('admin@armoniq.com');
		}
	});

	it('rejects empty fields, invalid email format, and short passwords', () => {
		const emptyResult = loginSchema.safeParse({
			email: '',
			password: '',
		});
		expect(emptyResult.success).toBe(false);

		const invalidEmail = loginSchema.safeParse({
			email: 'not-an-email',
			password: 'Password123!',
		});
		expect(invalidEmail.success).toBe(false);

		const shortPassword = loginSchema.safeParse({
			email: 'admin@armoniq.com',
			password: '123',
		});
		expect(shortPassword.success).toBe(false);
	});
});
