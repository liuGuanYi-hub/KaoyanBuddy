export default function StatCard({ label, value, detail, icon: Icon, tone = 'white' }) {
  const toneClasses = {
    lime: 'bn-block-lime',
    lavender: 'bn-block-lavender',
    amber: 'bn-block-amber',
    sky: 'bn-block-sky',
    dark: 'bn-block-dark',
    white: 'bn-card',
  };

  const isDark = tone === 'dark';

  return (
    <section className={`${toneClasses[tone] || toneClasses.white} bn-card-hover p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-white/65' : 'text-[#121214]/65'}`}>
            {label}
          </p>
          <p className={`t-num mt-2 text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-[#121214]'}`}>
            {value}
          </p>
          {detail && (
            <p className={`mt-1.5 text-xs font-medium ${isDark ? 'text-white/70' : 'text-[#121214]/70'}`}>
              {detail}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
              isDark ? 'bg-white/15 text-[#d8ee2e]' : 'bg-white/65 text-[#121214]'
            }`}
          >
            <Icon size={20} aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
