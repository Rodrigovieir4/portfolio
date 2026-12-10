/**
 * Os bipes da galeria de casos, os mesmos da "Image Gallery" (pedido do
 * Rodrigo, 10/12): uma onda quadrada curta, que sobe em 5 ms e some em
 * 65 ms. Só tocam com o som ligado no botão da galeria.
 */

/** Trocar de caso, abrir o detalhe e ligar o som, em Hz. */
export const BIPES = { abrir: 440, ligar: 660, trocar: 1400 } as const

let contexto: AudioContext | null = null

export function bipe(frequencia: number) {
  try {
    contexto ??= new AudioContext()
    const audio = contexto
    if (audio.state === "suspended") void audio.resume()
    const agora = audio.currentTime
    const onda = audio.createOscillator()
    const volume = audio.createGain()
    onda.type = "square"
    onda.frequency.setValueAtTime(frequencia, agora)
    volume.gain.setValueAtTime(1e-4, agora)
    volume.gain.linearRampToValueAtTime(0.038, agora + 0.005)
    volume.gain.exponentialRampToValueAtTime(1e-4, agora + 0.065)
    onda.connect(volume)
    volume.connect(audio.destination)
    onda.start(agora)
    onda.stop(agora + 0.07)
  } catch {
    // Sem áudio no navegador: a galeria segue muda.
  }
}
