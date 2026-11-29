import React from 'react';
import { BookOpen, Compass, Gamepad2, Trophy, X } from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-2xl rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-[#4a2f1a] text-amber-100">
          <h2 className="font-display text-xl font-bold">Panduan Penggunaan Guru & Siswa</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup panduan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto text-sm text-[#2b1d12] leading-relaxed">
          <p>
            <strong>The Rise of Nusantara : Kerajaan Singasari</strong> adalah media pembelajaran multimedia interaktif sejarah
            Kerajaan Singasari yang dirancang untuk siswa kelas IV SD berdasarkan catatan Kitab Pararaton,
            Negarakertagama, dan kurikulum IPS. Setiap pemain wajib mengisi <strong>Nama, Nomor Absen, dan Kelas</strong> sebelum bermain.
          </p>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#efe1c6] border border-[#d6be96]">
              <div className="flex items-center gap-2 font-display text-base font-bold text-[#78350f]">
                <BookOpen className="w-4 h-4" />
                <span>1. Menu Sejarah (23 Adegan & Kolase Tokoh)</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#432c19]">
                Jelajahi alur cerita dari masa Ken Arok hingga lahirnya Majapahit. Klik tombol interaktif di dalam
                adegan (misalnya keris, gerobak, batu nisan, atau peta ekspansi) untuk membuka fakta rahasia dan
                mengumpulkan item pusaka ke dalam tas.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#efe1c6] border border-[#d6be96]">
              <div className="flex items-center gap-2 font-display text-base font-bold text-[#065f46]">
                <Compass className="w-4 h-4" />
                <span>2. Menu Ensiklopedia</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#432c19]">
                Berisi tiga ensiklopedia lengkap: <strong>Raja & Tokoh</strong> (beserta silsilah Dinasti Rajasa),
                <strong> Peninggalan Bersejarah</strong> (Candi Singasari, Dwarapala, Pradnyaparamitha, Candi Kidal, dll),
                serta <strong>Aspek Kehidupan</strong> (Ekonomi, Sosial, Budaya & Agama, Politik).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#efe1c6] border border-[#d6be96]">
              <div className="flex items-center gap-2 font-display text-base font-bold text-[#1e40af]">
                <Gamepad2 className="w-4 h-4" />
                <span>3. Menu Permainan (Peta 8 Pos & 15 Item)</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#432c19]">
                Ikuti peta petualangan dari MULAI hingga SELESAI. Selesaikan kuis, tempa Keris Empu Gandring, susun
                urutan kronologi raja, cocokkan arca, dan gunakan item seperti <em>Kitab Pararaton</em>,{' '}
                <em>Semanggi Keberuntungan</em>, dan <em>Bulu Angin</em> sebagai bantuan saat menjawab kuis.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#efe1c6] border border-[#d6be96]">
              <div className="flex items-center gap-2 font-display text-base font-bold text-[#9f1239]">
                <Trophy className="w-4 h-4" />
                <span>4. Menu Leaderboard (Papan Ranking Pemain)</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#432c19]">
                Pantau peringkat seluruh siswa berdasarkan skor poin, pos misi selesai, adegan cerita, dan item pusaka.
                Gunakan tombol <strong>Ganti Pemain</strong> di Menu Utama jika perangkat dipakai bergantian di kelas.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#3d2817] text-amber-100 font-semibold hover:bg-[#5c3d24] cursor-pointer"
            >
              Mengerti, Ayo Mulai!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
