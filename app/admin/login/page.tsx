'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import {
  devLoginAction,
  loginAction,
  type LoginState,
} from './actions';
import { primaryButton, secondaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { BrandWordmark } from '@/components/shiny/BrandWordmark';
import { LanguageSwitcher } from '@/components/shiny/LanguageSwitcher';
import { useI18n } from '@/components/shiny/I18nProvider';

const initialState: LoginState = {};
const isDev = process.env.NODE_ENV !== 'production';

const fieldClass =
  'mt-2 h-11 w-full border border-warm-300 bg-transparent px-3 text-sm text-warm-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-100';

export default function AdminLoginPage() {
  const { dict, dir } = useI18n();
  const t = dict.admin.login;
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );
  const [devState, devFormAction, devPending] = useActionState(
    devLoginAction,
    initialState,
  );

  return (
    <div
      dir={dir}
      className="relative flex min-h-screen w-full items-center justify-center bg-warm-50 px-4 dark:bg-warm-950"
    >
      <div className="absolute end-4 top-4">
        <LanguageSwitcher mode="cookie" />
      </div>
      <div className="w-full max-w-md border border-warm-200 bg-white p-8 dark:border-warm-800 dark:bg-warm-900">
        <div className="text-center">
          <BrandWordmark className="text-4xl" />
          <h1 className="mt-4 font-display text-2xl font-medium">{t.title}</h1>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            {t.subtitle}
          </p>
        </div>

        <form action={formAction} className="mt-8 space-y-4">
          {state.error ? (
            <p
              role="alert"
              className="border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100"
            >
              {state.error}
            </p>
          ) : null}

          <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
            {t.username}
            <input
              key={state.email ?? 'email'}
              required
              type="text"
              name="email"
              autoComplete="username"
              defaultValue={state.email ?? ''}
              className={fieldClass}
            />
          </label>

          <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
            {t.password}
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
              className={fieldClass}
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className={cn(primaryButton, 'w-full')}
          >
            {pending ? t.signingIn : t.signIn}
          </button>
        </form>

        {isDev ? (
          <form
            action={devFormAction}
            className="mt-6 space-y-3 border-t border-warm-200 pt-6 dark:border-warm-800"
          >
            {devState.error ? (
              <p
                role="alert"
                className="border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100"
              >
                {devState.error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={devPending}
              className={cn(secondaryButton, 'w-full')}
            >
              {devPending ? t.signingIn : t.devSignIn}
            </button>
            <p className="text-center text-[0.6875rem] uppercase tracking-[0.16em] text-warm-500 dark:text-warm-400">
              {t.devNote}
            </p>
          </form>
        ) : null}

        <p className="mt-6 text-center text-xs text-warm-500 dark:text-warm-400">
          <Link href="/store" className="underline underline-offset-4">
            {t.returnToStore}
          </Link>
        </p>
      </div>
    </div>
  );
}
