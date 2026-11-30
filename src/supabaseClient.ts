import { supabase } from './supabaseClient'

export async function submitOnlineScore(playerName: string, score: number) {
  const { data, error } = await supabase
    .from('scores')
    .insert([
      { player_name: playerName, score: score }
    ])

  if (error) {
    console.error('Gagal mengirim data ke server online:', error.message)
    return { success: false, error: error.message }
  }

  console.log('Berhasil disimpan secara online!', data)
  return { success: true }
}
