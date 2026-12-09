import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    EnvelopeIcon,
    EyeIcon,
    EyeSlashIcon,
    LockClosedIcon,
    UserIcon,
} from '@heroicons/react/24/outline';
import GuestLayout from '@/Layouts/GuestLayout';
import Button from '@/Components/Button';
import SocialAuthButtons from '@/Components/SocialAuthButtons';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Daftar Akun" />

            <h1 className="mb-6 text-center font-display text-4xl font-semibold text-espresso-900">
                Buat <span className="italic text-soga-600">Akun</span>
            </h1>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label
                        htmlFor="name"
                        className="mb-1 block text-xs font-medium text-ink-secondary"
                    >
                        Nama Lengkap
                    </label>
                    <div className="relative flex items-center">
                        <UserIcon
                            className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={data.name}
                            autoComplete="name"
                            autoFocus
                            placeholder="Nama lengkap"
                            onChange={(e) => setData('name', e.target.value)}
                            aria-invalid={Boolean(errors.name)}
                            required
                            className={[
                                'min-h-[44px] w-full rounded-xl border bg-cream-50/60 pl-10 pr-4 text-sm text-espresso-900 placeholder:text-ink-muted transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                errors.name
                                    ? 'border-red-700 focus:border-red-700'
                                    : 'border-cream-200 focus:border-soga-600',
                            ].join(' ')}
                        />
                    </div>
                    {errors.name && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700">
                            {errors.name}
                        </p>
                    )}
                </div>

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
                            autoComplete="new-password"
                            placeholder="Minimal 8 karakter"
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

                <div>
                    <label
                        htmlFor="password_confirmation"
                        className="mb-1 block text-xs font-medium text-ink-secondary"
                    >
                        Konfirmasi Kata Sandi
                    </label>
                    <div className="relative flex items-center">
                        <LockClosedIcon
                            className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            id="password_confirmation"
                            type={showPassword ? 'text' : 'password'}
                            name="password_confirmation"
                            value={data.password_confirmation}
                            autoComplete="new-password"
                            placeholder="Ulangi kata sandi"
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            aria-invalid={Boolean(errors.password_confirmation)}
                            required
                            className={[
                                'min-h-[44px] w-full rounded-xl border bg-cream-50/60 pl-10 pr-4 text-sm text-espresso-900 placeholder:text-ink-muted transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                errors.password_confirmation
                                    ? 'border-red-700 focus:border-red-700'
                                    : 'border-cream-200 focus:border-soga-600',
                            ].join(' ')}
                        />
                    </div>
                    {errors.password_confirmation && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700">
                            {errors.password_confirmation}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={processing}
                    className="mt-2 w-full"
                >
                    Daftar
                </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-cream-200" aria-hidden="true" />
                <span className="text-xs uppercase tracking-wider text-ink-muted">
                    atau
                </span>
                <div className="h-px flex-1 bg-cream-200" aria-hidden="true" />
            </div>

            <SocialAuthButtons mode="register" />

            <p className="mt-6 text-center text-xs text-ink-secondary">
                Sudah punya akun?{' '}
                <Link
                    href={route('login')}
                    prefetch
                    className="font-semibold text-soga-600 hover:text-soga-800 hover:underline"
                >
                    Masuk
                </Link>
            </p>
        </GuestLayout>
    );
}
