import { Link, useForm, usePage } from '@inertiajs/react';
import Input from '@/Components/Input';
import Button from '@/Components/Button';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
        });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header>
                <h2 className="font-display text-2xl font-semibold text-espresso-900">
                    Informasi Profil
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                    Perbarui nama dan alamat email akun Sandang.id kamu.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-4">
                <Input
                    id="name"
                    label="Nama Lengkap"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    error={errors.name}
                    required
                    autoComplete="name"
                />

                <Input
                    id="email"
                    type="email"
                    label="Email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                    required
                    autoComplete="username"
                />

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="rounded-xl bg-cream-100 p-3 text-sm text-ink-secondary">
                        Alamat email kamu belum terverifikasi.{' '}
                        <Link
                            href={route('verification.send')}
                            method="post"
                            as="button"
                            className="font-medium text-soga-600 underline hover:text-soga-800"
                        >
                            Kirim ulang email verifikasi.
                        </Link>
                        {status === 'verification-link-sent' && (
                            <p className="mt-2 text-xs font-medium text-green-700">
                                Tautan verifikasi baru telah dikirim ke email kamu.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                    <Button type="submit" variant="primary" loading={processing}>
                        Simpan Perubahan
                    </Button>

                    {recentlySuccessful && (
                        <p role="status" className="text-sm font-medium text-green-700">
                            Tersimpan.
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}
