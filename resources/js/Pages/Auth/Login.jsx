import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    EnvelopeIcon,
    EyeIcon,
    EyeSlashIcon,
    LockClosedIcon,
} from '@heroicons/react/24/outline';
import GuestLayout from '@/Layouts/GuestLayout';
import Button from '@/Components/Button';
import SocialAuthButtons from '@/Components/SocialAuthButtons';

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Masuk" />

            <h1 className="mb-6 text-center font-display text-4xl font-semibold text-espresso-900">
                Selamat <span className="italic text-soga-600">Datang</span>
            </h1>

            {status && (
                <div
                    role="status"
                    className="mb-4 rounded-xl bg-green-100 px-4 py-3 text-sm font-medium text-green-800"
                >
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="mb-1 block text-xs font-medium text-ink-secondary"
                    >
                        Email
                    </label>
                    <div className="relative flex items-center">
                        <EnvelopeIcon
                            className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            autoFocus
                            placeholder="Alamat email"
                            onChange={(e) => setData('email', e.target.value)}
                            aria-invalid={Boolean(errors.email)}
                            required
                            className={[
                                'min-h-[44px] w-full rounded-xl border bg-cream-50/60 pl-10 pr-4 text-sm text-espresso-900 placeholder:text-ink-muted transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                errors.email
                                    ? 'border-red-700 focus:border-red-700'
                                    : 'border-cream-200 focus:border-soga-600',
                            ].join(' ')}
                        />
                    </div>
                    {errors.email && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700">
                            {errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-1 block text-xs font-medium text-ink-secondary"
                    >
                        Kata Sandi
                    </label>
                    <div className="relative flex items-center">
                        <LockClosedIcon
                            className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            placeholder="Kata sandi"
                            onChange={(e) => setData('password', e.target.value)}
                            aria-invalid={Boolean(errors.password)}
                            required
                            className={[
                                'min-h-[44px] w-full rounded-xl border bg-cream-50/60 pl-10 pr-11 text-sm text-espresso-900 placeholder:text-ink-muted transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                errors.password
                                    ? 'border-red-700 focus:border-red-700'
                                    : 'border-cream-200 focus:border-soga-600',
                            ].join(' ')}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                                showPassword
                                    ? 'Sembunyikan kata sandi'
                                    : 'Tampilkan kata sandi'
                            }
                            className="absolute right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition hover:text-espresso-900"
                        >
                            {showPassword ? (
                                <EyeSlashIcon className="h-4 w-4" aria-hidden="true" />
                            ) : (
                                <EyeIcon className="h-4 w-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                    {errors.password && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700">
                            {errors.password}
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label
                        htmlFor="remember"
                        className="inline-flex items-center gap-2 text-xs text-ink-secondary"
                    >
                        <input
                            id="remember"
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-cream-200 text-soga-600 focus:ring-soga-600"
                        />
                        <span>Ingat saya</span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-xs font-medium text-soga-600 hover:text-soga-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                        >
                            Lupa kata sandi?
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={processing}
                    className="mt-2 w-full"
                >
                    Masuk
                </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-cream-200" aria-hidden="true" />
                <span className="text-xs uppercase tracking-wider text-ink-muted">
                    atau
                </span>
                <div className="h-px flex-1 bg-cream-200" aria-hidden="true" />
            </div>

            <SocialAuthButtons mode="login" />

            <p className="mt-6 text-center text-xs text-ink-secondary">
                Belum punya akun?{' '}
                <Link
                    href={route('register')}
                    prefetch
                    className="font-semibold text-soga-600 hover:text-soga-800 hover:underline"
                >
                    Daftar
                </Link>
            </p>
        </GuestLayout>
    );
}
