import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function Toast({ message, onClose }) {
    if (!message) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl bg-espresso-900 px-4 py-3 text-sm text-cream-50 shadow-lift"
        >
            <CheckCircleIcon
                className="h-5 w-5 shrink-0 text-sand-400"
                aria-hidden="true"
            />
            <p className="flex-1 leading-snug">{message}</p>
            <button
                type="button"
                onClick={onClose}
                aria-label="Tutup notifikasi"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cream-200 hover:bg-soga-800 hover:text-white"
            >
                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );
}