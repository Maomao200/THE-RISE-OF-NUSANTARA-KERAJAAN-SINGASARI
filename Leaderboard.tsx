import { supabase } from './supabaseClient'

// Fungsi untuk menyimpan skor saat game selesai
async function savePlayerScore(playerName: string, finalScore: number) {
  try {
    const { data, error } = await supabase
      .from('scores')
      .insert([
        { player_name: playerName, score: finalScore }
      ])

    if (error) {
      console.error('Gagal menyimpan skor ke Supabase:', error.message)
      // Fallback opsional: simpan ke localStorage jika gagal terhubung
      saveToLocalFallback(playerName, finalScore)
      return false
    }

    console.log('Skor berhasil disimpan secara online!', data)
    return true
  } catch (err) {
    console.error('Terjadi kesalahan jaringan:', err)
    return false
  }
}

// Fungsi cadangan ke localStorage jika offline
function saveToLocalFallback(name: string, score: number) {
  const localScores = JSON.parse(localStorage.getItem('local_scores') || '[]')
  localScores.push({ player_name: name, score, created_at: new Date() })
  localStorage.setItem('local_scores', JSON.stringify(localScores))
}
