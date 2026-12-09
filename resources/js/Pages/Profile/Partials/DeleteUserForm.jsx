import { useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import Input from '@/Components/Input';
import Button from '@/Components/Button';

export default function DeleteUserForm({ className = '' }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <section className={`space-y-5 ${className}`}>
            <header>
                <h2 className="font-display text-2xl font-semibold text-espresso-900">
                    Hapus Akun
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                    Setelah akun dihapus, seluruh data akun akan terhapus secara permanen.
                </p>
            </header>

            <Button variant="danger" onClick={confirmUserDeletion}>
                Hapus Akun
            </Button>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-6">
                    <h2 className="font-display text-2xl font-semibold text-espresso-900">
                        Yakin ingin menghapus akun?
                    </h2>
                    <p className="mt-2 text-sm text-ink-secondary">
                        Masukkan kata sandi kamu untuk mengonfirmasi penghapusan akun secara permanen.
                    </p>

                    <div className="mt-5">
                        <Input
                            id="delete_password"
                            type="password"
                            label="Kata Sandi"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            placeholder="Masukkan kata sandi"
                            required
                        />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <Button variant="secondary" onClick={closeModal}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant="danger"
                            loading={processing}
                        >
                            Ya, Hapus Akun
                        </Button>
                    </div>
                </form>
            </Modal>
        </section>
    );
}
