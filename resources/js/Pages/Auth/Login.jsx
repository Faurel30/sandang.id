import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import BrandLogo from '@/Components/BrandLogo';
import Button from '@/Components/Button';
import Checkbox from '@/Components/Checkbox';
import Input from '@/Components/Input';

export default function Login({ status }) {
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
        <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 py-12">
            <Head title="Masuk Admin" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md"
            >
                <div className="mb-8 flex flex-col items-center text-center">
                    <BrandLogo tone="light" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-soga-600">
                        Panel Pengelola Toko
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-semibold text-espresso-900">
                        Masuk ke <span className="italic text-soga-600">Admin</span>
                    </h1>
                </div>

                <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
                    {status && (
                        <div className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <Input
                            id="email"
                            type="email"
                            label="Email Admin"
                            value={data.email}
                            autoComplete="username"
                            autoFocus
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            placeholder="admin@sandang.id"
                            required
                        />

                        <Input
                            id="password"
                            type="password"
                            label="Kata Sandi"
                            value={data.password}
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            placeholder="••••••••"
                            required
                        />

                        <label className="flex items-center gap-2 text-sm text-ink-secondary">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            <span>Ingat saya</span>
                        </label>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={processing}
                            className="mt-2 w-full"
                        >
                            {processing ? 'Memproses...' : 'Masuk ke Panel Admin'}
                        </Button>
                    </form>
                </div>

                <p className="mt-6 text-center text-xs text-ink-muted">
                    Hanya akun dengan peran <span className="font-semibold text-espresso-900">admin</span> yang dapat mengakses dashboard ini.
                </p>
            </motion.div>
        </div>
    );
}
