import {
    CheckCircleIcon,
    ExclamationCircleIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

export default function Toast({ message, tone = 'success', onClose }) {
    if (!message) return null;

    const isError = tone === 'error';

    return (
        <div
            role="status"
            aria-live="polite"
            className={[
                'fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-lift',
                isError
                    ? 'bg-red-800 text-white'
                    : 'bg-espresso-900 text-cream-50',
            ].join(' ')}
        >
            {isError ? (
                <ExclamationCircleIcon
                    className="h-5 w-5 shrink-0 text-red-200"
                    aria-hidden="true"
                />
            ) : (
                <CheckCircleIcon
                    className="h-5 w-5 shrink-0 text-sand-400"
                    aria-hidden="true"
                />
            )}
            <p className="flex-1 leading-snug">{message}</p>
            <button
                type="button"
                onClick={onClose}
                aria-label="Tutup notifikasi"
                className={[
                    'inline-flex h-8 w-8 items-center justify-center rounded-lg transition',
                    isError
                        ? 'text-red-100 hover:bg-red-900 hover:text-white'
                        : 'text-cream-200 hover:bg-soga-800 hover:text-white',
                ].join(' ')}
            >
                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );
}
