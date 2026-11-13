'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createAdminSession } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export type LoginState = {
  error?: string;
  email?: string;
};

async function authenticateAdmin(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!admin) {
    return null;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  return valid ? admin : null;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Invalid credentials.',
      email: String(formData.get('email') ?? ''),
    };
  }

  const admin = await authenticateAdmin(
    parsed.data.email,
    parsed.data.password,
  );

  if (!admin) {
    return { error: 'Email or password is incorrect.', email: parsed.data.email };
  }

  await createAdminSession({ userId: admin.id, email: admin.email });
  redirect('/admin');
}

export async function devLoginAction(
  _previous: LoginState,
  _formData: FormData,
): Promise<LoginState> {
  if (process.env.NODE_ENV === 'production') {
    return { error: 'Developer login is disabled in production.' };
  }

  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return {
      error: 'ADMIN_EMAIL and ADMIN_PASSWORD must be set for developer login.',
    };
  }

  const admin = await authenticateAdmin(email, password);

  if (!admin) {
    return {
      error:
        'Developer credentials do not match the seeded administrator. Run the seed.',
    };
  }

  await createAdminSession({ userId: admin.id, email: admin.email });
  redirect('/admin');
}
