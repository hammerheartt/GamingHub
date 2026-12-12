import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = {
    open: boolean
    title: string
    onClose: () => void
    children: ReactNode
}

export default function Modal({ open, title, onClose, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    return (
        <dialog
            ref={ref}
            className="modal"
            aria-labelledby={titleId}
            onClose={onClose}
            onClick={e => { if (e.target === ref.current) onClose() }}
        >
            <div className="modal-body">
                <div className="modal-header">
                    {title ? <h2 id={titleId}>{title}</h2> : <span />}
                    <button className="icon-btn" onClick={onClose} aria-label="Close">
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}