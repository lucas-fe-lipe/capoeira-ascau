import { getCorSeloVerificado } from '../data/graduacoesData';

export default function VerifiedBadge({ perfil, size = 'w-4 h-4' }) {
  const selo = getCorSeloVerificado(perfil);
  if (!selo) return null;

  const hexLower = selo.hex.toLowerCase();
  const isBranca = hexLower === '#ffffff';
  const isAmarela = hexLower === '#ffde59';
  const isPreta = hexLower === '#232323';

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${size} shrink-0 inline-block`}
      role="img"
      aria-label={`Verificado (${selo.nome})`}
      title={`Verificado (${selo.nome})`}
    >
      <circle
        cx="12"
        cy="12"
        r="11"
        fill={selo.hex}
        stroke={
          isBranca
            ? '#71717a'
            : isAmarela
              ? 'rgba(0,0,0,0.18)'
              : isPreta
                ? 'rgba(255,255,255,0.28)'
                : 'none'
        }
        strokeWidth={isBranca ? '1.5' : isAmarela || isPreta ? '1.1' : '0'}
      />
      <path
        d="M7 12.5L10.3 15.8L17.2 8.6"
        fill="none"
        stroke={isBranca ? '#18181b' : '#ffffff'}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
