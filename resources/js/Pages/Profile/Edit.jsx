import { Head, router, usePage } from '@inertiajs/react';
import { ArrowRightStartOnRectangleIcon } from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import Button from '@/Components/Button';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <ShopLayout>
            <Head title="Profil Saya" />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                            Akun Saya
                        </p>
                        <h1 className="mt-1 font-display text-4xl font-semibold text-espresso-900">
                            Pengaturan{' '}
                            <span className="italic text-soga-600">Profil</span>
                        </h1>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Masuk sebagai <strong className="text-espresso-900">{user.email}</strong>
                        </p>
                    </div>

                    <Button variant="secondary" size="sm" onClick={handleLogout}>
                        <ArrowRightStartOnRectangleIcon
                            className="h-4 w-4"
                            aria-hidden="true"
                        />
                        Keluar
                    </Button>
                </div>

                <div className="mt-8 space-y-6">
                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </ShopLayout>
    );
}
