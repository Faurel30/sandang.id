import { useRef } from 'react';
import { useForm } from '@inertiajs/react';
import Input from '@/Components/Input';
import Button from '@/Components/Button';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (err) => {
                if (err.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (err.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={className}>
            <header>
                <h2 className="font-display text-2xl font-semibold text-espresso-900">
                    Ubah Kata Sandi
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                    Gunakan kata sandi yang kuat untuk menjaga keamanan akunmu.
                </p>
            </header>

            <form onSubmit={updatePassword} className="mt-6 space-y-4">
                <Input
                    id="current_password"
                    type="password"
                    label="Kata Sandi Saat Ini"
                    value={data.current_password}
                    onChange={(e) => setData('current_password', e.target.value)}
                    error={errors.current_password}
                    autoComplete="current-password"
                />

                <Input
                    id="password"
                    type="password"
                    label="Kata Sandi Baru"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    autoComplete="new-password"
                />

                <Input
                    id="password_confirmation"
                    type="password"
                    label="Konfirmasi Kata Sandi Baru"
                    value={data.password_confirmation}
                    onChange={(e) =>
                        setData('password_confirmation', e.target.value)
                    }
                    error={errors.password_confirmation}
                    autoComplete="new-password"
                />

                <div className="flex items-center gap-4 pt-2">
                    <Button type="submit" variant="primary" loading={processing}>
                        Perbarui Kata Sandi
                    </Button>

                    {recentlySuccessful && (
                        <p role="status" className="text-sm font-medium text-green-700">
                            Kata sandi diperbarui.
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}
