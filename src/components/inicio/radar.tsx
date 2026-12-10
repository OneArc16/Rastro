export function Radar() {
  return (
    <svg
      aria-hidden="true"
      className="dashboard-radar pointer-events-none absolute -right-26 -bottom-28 size-72 sm:-right-8 sm:-bottom-24 sm:size-88 lg:-right-3 lg:-bottom-28 lg:size-[27rem]"
      viewBox="0 0 360 360"
      fill="none"
    >
      <defs>
        <linearGradient id="radar-sweep" x1="254" y1="78" x2="182" y2="180" gradientUnits="userSpaceOnUse">
          <stop stopColor="#82e9fb" stopOpacity=".42" />
          <stop offset="1" stopColor="#82e9fb" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke="#a4ceff" strokeOpacity=".24">
        <circle cx="180" cy="180" r="150" />
        <circle cx="180" cy="180" r="120" strokeDasharray="2 5" />
        <circle cx="180" cy="180" r="90" />
        <circle cx="180" cy="180" r="60" />
        <circle cx="180" cy="180" r="30" />
        <path d="M180 20v320M20 180h320" strokeDasharray="3 6" />
      </g>
      <g className="dashboard-radar-sweep">
        <path d="M180 180L180 32a148 148 0 0 1 128 73Z" fill="url(#radar-sweep)" />
        <path d="m180 180 128-75" stroke="#a0ecff" strokeOpacity=".7" />
      </g>
      <g fill="#b7f1ff">
        <circle cx="180" cy="180" r="4" />
        <circle cx="242" cy="115" r="4" />
        <circle cx="122" cy="197" r="3" fillOpacity=".65" />
        <circle cx="272" cy="242" r="2.5" fillOpacity=".8" />
      </g>
      <circle cx="242" cy="115" r="10" stroke="#b7f1ff" strokeOpacity=".45" />
    </svg>
  );
}
