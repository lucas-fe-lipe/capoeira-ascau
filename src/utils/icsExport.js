function escapeIcsText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatIcsDateTime(dataStr, horarioStr, addHours = 0) {
  // dataStr: YYYY-MM-DD, horarioStr: HH:MM
  const [y, m, d] = (dataStr || '2026-01-01').split('-').map(Number);
  const [hh, mm] = (horarioStr || '09:00').split(':').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, (hh || 0) + addHours, mm || 0, 0);

  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}` +
    `T${pad(dt.getHours())}${pad(dt.getMinutes())}00`
  );
}

export function exportarEventosParaIcs(eventos, nomeArquivo = 'agenda-eventos-capoeira.ics') {
  if (!Array.isArray(eventos) || eventos.length === 0) return false;

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Capoeira ASCAU//Agenda de Eventos//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  eventos.forEach((ev, idx) => {
    const uid = `${ev.id || idx}-${ev.data || 'evento'}@capoeira-ascau`;
    const dtStart = formatIcsDateTime(ev.data, ev.horario, 0);
    const dtEnd = formatIcsDateTime(ev.data, ev.horario, 2);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcsText(ev.nome || 'Evento de Capoeira')}`);
    if (ev.local) {
      lines.push(`LOCATION:${escapeIcsText(ev.local)}`);
    }
    if (ev.detalhes) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.detalhes)}`);
    }
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function formatarDataBr(dataStr) {
  if (!dataStr || typeof dataStr !== 'string') return '';
  const parts = dataStr.split('-');
  if (parts.length !== 3) return dataStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatarDataCurtaBr(dataStr) {
  if (!dataStr || typeof dataStr !== 'string') return '';
  const parts = dataStr.split('-');
  if (parts.length !== 3) return dataStr;
  return `${parts[2]}/${parts[1]}`;
}

export function isCorClara(hexColor) {
  if (!hexColor || typeof hexColor !== 'string') return false;
  const clean = hexColor.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}
