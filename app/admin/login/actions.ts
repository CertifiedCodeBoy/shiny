'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createAdminSession } from '@/lib/auth';
import { getRequestLocale } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';

async function loginMessages() {
  return getDictionary(await getRequestLocale()).admin.login;
}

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
  const messages = await loginMessages();
  const loginSchema = z.object({
    email: z.string().trim().min(1, messages.errorUsername),
    password: z.string().min(1, messages.errorPassword),
  });
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? messages.errorInvalid,
      email: String(formData.get('email') ?? ''),
    };
  }

  const admin = await authenticateAdmin(
    parsed.data.email,
    parsed.data.password,
  );

  if (!admin) {
    return { error: messages.errorIncorrect, email: parsed.data.email };
  }

  await createAdminSession({ userId: admin.id, email: admin.email });
  redirect('/admin');
}

export async function devLoginAction(
  _previous: LoginState,
  _formData: FormData,
): Promise<LoginState> {
  const messages = await loginMessages();

  if (process.env.NODE_ENV === 'production') {
    return { error: messages.errorDevDisabled };
  }

  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return { error: messages.errorDevConfig };
  }

  const admin = await authenticateAdmin(email, password);

  if (!admin) {
    return { error: messages.errorDevMismatch };
  }

  await createAdminSession({ userId: admin.id, email: admin.email });
  redirect('/admin');
}
