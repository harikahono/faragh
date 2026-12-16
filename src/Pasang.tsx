export type PromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && (navigator as { standalone?: boolean }).standalone === true)
  )
}

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

type Props = {
  prompt: PromptEvent | null
  onDismiss: () => void
}

export default function Pasang({ prompt, onDismiss }: Props) {
  if (isStandalone()) return null
  if (!prompt && !isIOS()) return null

  async function install() {
    if (!prompt) return
    await prompt.prompt()
    await prompt.userChoice
    onDismiss()
  }

  return (
    <section className="pasang">
      {prompt ? (
        <>
          <p className="hint">Pasang Faragh di layar utama supaya bisa dibuka tanpa browser.</p>
          <button className="primary" onClick={install}>
            Pasang aplikasi
          </button>
        </>
      ) : (
        <p className="hint">Pasang lewat ikon Bagikan, lalu pilih Tambahkan ke Layar Utama.</p>
      )}
      <button className="link" onClick={onDismiss}>
        Tutup
      </button>
    </section>
  )
}
