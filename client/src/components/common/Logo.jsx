export const Logo = ({ light = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={light ? '#c49a52' : '#133026'}
        />
        <path
          d="M9 19.5L20 10L31 19.5"
          stroke={light ? '#0d221b' : '#c49a52'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13 18.5V30H27V18.5"
          stroke={light ? '#0d221b' : '#fafaf8'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 30V23.5H22.5V30"
          stroke={light ? '#0d221b' : '#c49a52'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            light ? 'text-white' : 'text-brand-900'
          }`}
        >
          Ravi Properties
        </span>
        <span
          className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${
            light ? 'text-gold-400' : 'text-gold-600'
          }`}
        >
          Real Estate
        </span>
      </span>
    </span>
  );
};
