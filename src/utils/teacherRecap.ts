import { LeaderboardEntry } from '../types/game';

export const TOTAL_STAGES = 8;
export const TOTAL_SCENES = 23;
export const TOTAL_ITEMS = 15;
export const TOTAL_BADGES = 10;

export function sortForRecap(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort(
    (a, b) =>
      a.kelas.localeCompare(b.kelas, 'id', { numeric: true }) ||
      a.noAbsen.localeCompare(b.noAbsen, 'id', { numeric: true }) ||
      a.nama.localeCompare(b.nama, 'id')
  );
}

export function summarizeRecap(entries: LeaderboardEntry[]) {
  const count = entries.length;
  const total = entries.reduce((sum, entry) => sum + entry.totalPoints, 0);
  const highest = entries.reduce((max, entry) => Math.max(max, entry.totalPoints), 0);
  return {
    count,
    average: count > 0 ? Math.round(total / count) : 0,
    highest,
  };
}

const CSV_HEADERS = [
  'Kelas',
  'No Absen',
  'Nama Siswa',
  'Pos Misi',
  'Adegan',
  'Item',
  'Lencana',
  'Gelar',
  'Total Skor',
  'Terakhir Diperbarui',
];

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  // Prefix spreadsheet formulas so student-entered names cannot run as formulas when opened in Excel.
  const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export function downloadRecapCsv(entries: LeaderboardEntry[], fileName: string): void {
  const rows = entries.map((entry) => [
    entry.kelas,
    entry.noAbsen,
    entry.nama,
    `${entry.completedStagesCount}/${TOTAL_STAGES}`,
    `${entry.completedScenesCount}/${TOTAL_SCENES}`,
    `${entry.collectedItemsCount}/${TOTAL_ITEMS}`,
    `${entry.badgesCount ?? 0}/${TOTAL_BADGES}`,
    entry.heroTitle ?? '',
    entry.totalPoints,
    new Date(entry.updatedAt).toLocaleString('id-ID'),
  ]);

  const csv = [CSV_HEADERS, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
