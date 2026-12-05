import React from 'react';
import { LeaderboardEntry } from '../../types/game';
import { TOTAL_BADGES, TOTAL_ITEMS, TOTAL_SCENES, TOTAL_STAGES } from '../../utils/teacherRecap';

interface TeacherRecapTableProps {
  entries: LeaderboardEntry[];
}

export const TeacherRecapTable: React.FC<TeacherRecapTableProps> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="p-12 text-center text-sm font-semibold text-[#5c3d24]">
        Belum ada data siswa yang cocok dengan filter ini.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <caption className="sr-only">Rekap nilai siswa per kelas</caption>
        <thead>
          <tr className="bg-[#e3d2b4] text-[#432c19] text-xs font-bold uppercase tracking-wider border-b-2 border-[#cfb68d]">
            <th scope="col" className="py-3.5 px-4">Kelas</th>
            <th scope="col" className="py-3.5 px-4">No. Absen</th>
            <th scope="col" className="py-3.5 px-4">Nama Siswa</th>
            <th scope="col" className="py-3.5 px-4 text-right">Pos Misi</th>
            <th scope="col" className="py-3.5 px-4 text-right">Adegan</th>
            <th scope="col" className="py-3.5 px-4 text-right">Item</th>
            <th scope="col" className="py-3.5 px-4 text-right">Lencana</th>
            <th scope="col" className="py-3.5 px-4 text-right">Total Skor</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#dfcca8] text-sm">
          {entries.map((entry) => (
            <tr key={entry.id} className="bg-white/70 hover:bg-amber-50/70 text-[#2b1d12]">
              <td className="py-3.5 px-4 font-semibold whitespace-nowrap">{entry.kelas}</td>
              <td className="py-3.5 px-4 font-mono-num">{entry.noAbsen}</td>
              <td className="py-3.5 px-4">
                <div className="flex flex-col">
                  <span className="font-bold">{entry.nama}</span>
                  {entry.heroTitle && (
                    <span className="text-[11px] font-semibold text-amber-800">{entry.heroTitle}</span>
                  )}
                </div>
              </td>
              <td className="py-3.5 px-4 text-right font-mono-num">
                {entry.completedStagesCount}/{TOTAL_STAGES}
              </td>
              <td className="py-3.5 px-4 text-right font-mono-num">
                {entry.completedScenesCount}/{TOTAL_SCENES}
              </td>
              <td className="py-3.5 px-4 text-right font-mono-num">
                {entry.collectedItemsCount}/{TOTAL_ITEMS}
              </td>
              <td className="py-3.5 px-4 text-right font-mono-num">
                {entry.badgesCount ?? 0}/{TOTAL_BADGES}
              </td>
              <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#92400e]">
                {entry.totalPoints}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
