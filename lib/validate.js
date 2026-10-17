import { z } from 'zod';

/* ---------- shared field schemas ---------- */

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .email('Enter a valid email address');

export const loginPasswordSchema = z
  .string()
  .min(1, 'Password is required')
  .max(128, 'Password is too long');

export const registerPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name is too long');

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, 'Invalid ID format');

/* ---------- request schemas ---------- */

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: registerPasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const reviewSchema = z.object({
  productId: objectIdSchema,
  user: nameSchema,
  rating: z.coerce
    .number()
    .int('Rating must be a whole number')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
  comment: z
    .string()
    .trim()
    .min(5, 'Comment must be at least 5 characters')
    .max(1000, 'Comment is too long'),
});

export const orderRequestSchema = z.object({
  orderId: objectIdSchema,
  reason: z
    .string()
    .trim()
    .min(5, 'Reason must be at least 5 characters')
    .max(500, 'Reason is too long'),
});

export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  phone: z.string().trim().max(20, 'Phone number is too long').optional(),
  address: z
    .object({
      street: z.string().trim().max(200).optional(),
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      zipCode: z.string().trim().max(20).optional(),
      country: z.string().trim().max(100).optional(),
    })
    .optional(),
  avatar: z.string().trim().max(500, 'Invalid avatar URL').optional(),
});

export const promoValidateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Promo code is too short')
    .max(32, 'Promo code is too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Promo code contains invalid characters'),
  orderAmount: z.coerce.number().min(0, 'Order amount cannot be negative').optional(),
});

/* ---------- helpers ---------- */

/** Parse with a zod schema; returns the first human-readable issue on failure. */
export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, data: result.data };
  const first = result.error.issues[0];
  return { ok: false, message: first?.message || 'Invalid input' };
}

/** Standard 400 JSON response for validation failures. */
export function validationResponse(message) {
  return Response.json({ success: false, message }, { status: 400 });
}
