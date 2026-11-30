import { useRef, useState } from 'react'
import { applyBackup, backupFilename, buildBackup, parseBackup, summarize, type Backup } from '../backup'
import { useStored } from '../store'
import type { BackupState } from '../backup'

/** Download a backup, or restore one. Everything is stored in this browser only: no account, no server. */
export function YourDataView() {
  const [state, setState] = useStored<BackupState>('backupState', {})
  const [pending, setPending] = useState<{ backup: Backup; skipped: number; name: string } | null>(null)
  const [error, setError] = useState('')
  const [justExported, setJustExported] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const exportNow = () => {
    const blob = new Blob([JSON.stringify(buildBackup(localStorage), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFilename()
    a.click()
    URL.revokeObjectURL(url)
    setState({ ...state, lastExportAt: new Date().toISOString() })
    setJustExported(true)
  }

  const onFile = async (file: File | undefined) => {
    setError('')
    setPending(null)
    if (!file) return
    if (file.size > 2_000_000) return setError('That file is too big to be a backup.')
    const result = parseBackup(await file.text())
    if (!result.ok) return setError(result.error)
    setPending({ backup: result.backup, skipped: result.skipped, name: file.name })
  }

  const restore = () => {
    if (!pending) return
    applyBackup(localStorage, pending.backup)
    // The app reads saved data when it starts, so reload to show the restored data.
    location.hash = 'today'
    location.reload()
  }

  return (
    <>
      <div className="lede">
        <div>
          <h2>Your data</h2>
          <p>
            Your progress (the dishes you’ve made, your notes, your choices) is saved only in this browser, on this device. There’s no
            account. Back it up to keep it safe, or to move it to another device.
          </p>
        </div>
      </div>

      <div className="data-grid">
        <section className="card">
          <h3>Back up</h3>
          <p>Downloads one small file with everything. Keep it somewhere safe, or send it to yourself.</p>
          <button className="btn primary big" onClick={exportNow}>Download backup</button>
          {justExported && <p className="data-ok" role="status">Backup downloaded. To use it on another device, open the app there and choose “Restore”.</p>}
          {state.lastExportAt && <p className="kv">Last backup: {new Date(state.lastExportAt).toLocaleString()}</p>}
        </section>

        <section className="card">
          <h3>Restore</h3>
          <p>Choose a backup file you downloaded earlier. You’ll see what’s in it before anything changes.</p>
          <input ref={fileInput} type="file" accept="application/json,.json" className="sr-only" id="backup-file" onChange={(e) => void onFile(e.target.files?.[0])} />
          <label htmlFor="backup-file" className="btn big" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.current?.click() } }}>Choose a backup file…</label>
          {error && <p className="data-error" role="alert">{error}</p>}
          {pending && (
            <div className="data-confirm" role="group" aria-label="Confirm restore">
              <p><b>{pending.name}</b>{pending.backup.exportedAt ? ` · saved ${new Date(pending.backup.exportedAt).toLocaleDateString()}` : ''}</p>
              <ul>{summarize(pending.backup).map((l) => <li key={l}>{l}</li>)}</ul>
              {pending.skipped > 0 && <p className="kv">{pending.skipped} entr{pending.skipped === 1 ? 'y' : 'ies'} for recipes that no longer exist will be skipped.</p>}
              <p><b>This replaces what’s saved in this browser now.</b> Download a backup first if you want to keep it.</p>
              <button className="btn primary" onClick={restore}>Replace my data with this</button>{' '}
              <button className="btn ghost" onClick={() => { setPending(null); if (fileInput.current) fileInput.current.value = '' }}>Cancel</button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
