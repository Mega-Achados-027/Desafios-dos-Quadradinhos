import { DepositPaceId, ReminderConfig } from '../types';

const ICS_WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatLocalICSDateTime(date: Date): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function formatUTCStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeICSText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Generates a valid RFC 5545 iCalendar (.ics) file with recurring RRULE and native VALARM.
 */
export function buildReminderICS(params: {
  challengeName: string;
  reminder: ReminderConfig;
  paceId: DepositPaceId;
  appUrl: string;
  now?: Date;
}): string {
  const { challengeName, reminder, paceId, appUrl, now = new Date() } = params;
  const [rawH, rawM] = reminder.time.split(':');
  const hour = Math.max(0, Math.min(23, parseInt(rawH || '19', 10) || 0));
  const minute = Math.max(0, Math.min(59, parseInt(rawM || '0', 10) || 0));

  const isDaily = paceId === 'daily';
  const start = new Date(now.getTime());
  start.setHours(hour, minute, 0, 0);

  if (isDaily) {
    if (start.getTime() <= now.getTime()) {
      start.setDate(start.getDate() + 1);
    }
  } else {
    const targetDay = ((reminder.dayOfWeek % 7) + 7) % 7;
    const currentDay = start.getDay();
    let deltaDays = (targetDay - currentDay + 7) % 7;
    if (deltaDays === 0 && start.getTime() <= now.getTime()) {
      deltaDays = 7;
    }
    start.setDate(start.getDate() + deltaDays);
  }

  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const byDay = ICS_WEEKDAYS[((reminder.dayOfWeek % 7) + 7) % 7];
  const rrule = isDaily ? 'RRULE:FREQ=DAILY' : `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`;

  const summary = `💰 Hora do depósito — ${challengeName}`;
  const description = `Lembrete para marcar mais um quadradinho no Desafio dos Quadradinhos.\nAcesse: ${appUrl}`;
  const uid = `desafio-quadradinhos-${Date.now()}@quadradinhos.app`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Desafio dos Quadradinhos//Lembrete Financeiro//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUTCStamp(now)}`,
    `DTSTART:${formatLocalICSDateTime(start)}`,
    `DTEND:${formatLocalICSDateTime(end)}`,
    rrule,
    `SUMMARY:${escapeICSText(summary)}`,
    `DESCRIPTION:${escapeICSText(description)}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICSText(summary)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];

  return lines.join('\r\n');
}

/**
 * Downloads the generated .ics file so iOS Safari / Android opens the native Calendar import dialog.
 */
export function downloadReminderICS(params: {
  challengeName: string;
  reminder: ReminderConfig;
  paceId: DepositPaceId;
}): void {
  if (typeof window === 'undefined') return;

  const appUrl = window.location.href;
  const icsContent = buildReminderICS({
    challengeName: params.challengeName,
    reminder: params.reminder,
    paceId: params.paceId,
    appUrl,
  });

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = 'lembrete-desafio-quadradinhos.ics';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 4000);
}
