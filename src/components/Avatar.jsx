// Mostra a foto comprimida/URL do perfil ou o ícone de avatar genérico
export default function Avatar({ src, alt = 'Avatar', iconSize = 'w-5 h-5' }) {
  const isValid =
    typeof src === 'string' &&
    (src.startsWith('data:image/') || src.startsWith('https://') || src.startsWith('./') || src.startsWith('/'));

  if (isValid) {
    return <img src={src} alt={alt} className="w-full h-full object-cover" />;
  }

  return (
    <svg
      className={`${iconSize} text-zinc-500 dark:text-zinc-400`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z" />
    </svg>
  );
}
