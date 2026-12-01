'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
	useForm,
	type DefaultValues,
	type FieldValues,
	type UseFormReturn,
} from 'react-hook-form';
import type { ZodType } from 'zod';

export interface UseValidatedFormOptions<TValues extends FieldValues> {
	schema: ZodType<TValues, TValues>;
	defaultValues: NoInfer<DefaultValues<TValues>>;
	mode?: 'onTouched' | 'onBlur' | 'onSubmit' | 'onChange';
}

export function useValidatedForm<TValues extends FieldValues>({
	schema,
	defaultValues,
	mode = 'onTouched',
}: UseValidatedFormOptions<TValues>): UseFormReturn<TValues> {
	return useForm<TValues>({
		resolver: zodResolver(schema),
		defaultValues,
		mode,
		shouldFocusError: true,
	});
}
