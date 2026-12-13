import { useState, type ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from './Modal'
import { errorMessages } from '../utils/errors'

type Props = {
    open: boolean
    title: string
    children: ReactNode
    confirmLabel?: string
    onConfirm: () => Promise<void>
    onClose: () => void
}

export default function ConfirmDialog({ open, title, children, confirmLabel = 'Delete', onConfirm, onClose }: Props) {
    const [busy, setBusy] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    function close() {
        setErrors([])
        onClose()
    }

    async function confirm() {
        setBusy(true)
        setErrors([])
        try {
            await onConfirm()
            close()
        } catch (err) {
            setErrors(errorMessages(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <Modal open={open} title={title} onClose={close}>
            <div className="muted">{children}</div>
            {errors.length > 0 && (
                <ul className="form-error" role="alert">{errors.map(m => <li key={m}>{m}</li>)}</ul>
            )}
            <div className="modal-actions-split">
                <button className="btn btn-danger" onClick={confirm} disabled={busy}>
                    <Trash2 size={16} /> {busy ? 'Working…' : confirmLabel}
                </button>
                <button className="btn btn-ghost" onClick={close}>Cancel</button>
            </div>
        </Modal>
    )
}