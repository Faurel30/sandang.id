export default function SectionHeading({
    eyebrow,
    title,
    accent,
    subtitle,
    align = 'left',
    className = '',
}) {
    const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

    return (
        <div className={['max-w-2xl', alignment, className].join(' ')}>
            {eyebrow && (
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-soga-600">
                    {eyebrow}
                </p>
            )}
            <h2 className="font-display text-3xl font-semibold leading-tight text-espresso-900 md:text-4xl">
                {title}{' '}
                {accent && <span className="italic text-soga-600">{accent}</span>}
            </h2>
            {subtitle && (
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary md:text-base">
                    {subtitle}
                </p>
            )}
        </div>
    );
}