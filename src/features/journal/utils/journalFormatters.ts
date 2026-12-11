const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatJournalDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const month = MONTHS[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
}

export function formatEntryCount(count: number): string {
  return count === 1 ? '1 entry' : `${count} entries`;
}

export function generateJournalEntryId(): string {
  return `journal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
