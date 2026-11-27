function buildConicBackground(colors) {
  if (!Array.isArray(colors) || colors.length === 0) return null;
  if (colors.length === 1) return colors[0];
  if (colors.length === 2) {
    return `conic-gradient(${colors[0]} 0deg 180deg, ${colors[1]} 180deg 360deg)`;
  }
  return `conic-gradient(${colors[0]} 0deg 120deg, ${colors[1]} 120deg 240deg, ${colors[2]} 240deg 360deg)`;
}

export default function Avatar({
  src,
  alt = 'Avatar',
  iconSize = 'w-5 h-5',
  borderColors = null,
  borderWidth = 2,
}) {
  const isValid =
    typeof src === 'string' &&
    (src.startsWith('data:image/') ||
      src.startsWith('https://') ||
      src.startsWith('./') ||
      src.startsWith('/'));

  const innerContent = isValid ? (
    <img src={src} alt={alt} className="w-full h-full object-cover" />
  ) : (
    <svg
      className={`${iconSize} text-zinc-500 dark:text-zinc-400`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z" />
    </svg>
  );

  const conicBg = buildConicBackground(borderColors);

  if (conicBg) {
    return (
      <div
        className="w-full h-full rounded-full ring-1 ring-black/15 dark:ring-white/20 flex items-center justify-center"
        style={{
          background: conicBg,
          padding: `${borderWidth}px`,
        }}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
          {innerContent}
        </div>
      </div>
    );
  }

  return innerContent;
}
