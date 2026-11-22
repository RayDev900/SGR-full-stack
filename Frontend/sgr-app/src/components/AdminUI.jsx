// Ubicación sugerida: src/components/AdminUI.jsx  (junto a admin-ui.css)
// Piezas compartidas del panel admin: Modal, Drawer, ConfirmDialog, Switch y Toast.
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { PiXLight, PiCheckCircleLight, PiWarningCircleLight } from 'react-icons/pi'
import './admin-ui.css'

/* ---------- Bloqueo de scroll con contador (permite diálogos apilados) ---------- */
let scrollLocks = 0
const lockScroll = () => {
    if (scrollLocks++ === 0) document.body.style.overflow = 'hidden'
}
const unlockScroll = () => {
    if (--scrollLocks === 0) document.body.style.overflow = ''
}

const FOCUSABLE =
    'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'

/* ---------- Comportamiento accesible de diálogos ---------- */
// Foco inicial, Escape, bloqueo de scroll, trampa de Tab y retorno del foco
function useDialogBehavior({ onClose, enabled = true }) {
    const dialogRef = useRef(null)
    const onCloseRef = useRef(onClose)
    useEffect(() => {
        onCloseRef.current = onClose
    }, [onClose])

    useEffect(() => {
        const trigger = document.activeElement
        const root = dialogRef.current
        const first =
            root?.querySelector('[data-autofocus]') ||
            root?.querySelector('input, textarea, select') ||
            root?.querySelector('.adm-close')
        first?.focus()
        lockScroll()

        return () => {
            unlockScroll()
            trigger?.focus?.()
        }
    }, [])

    useEffect(() => {
        if (!enabled) return
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onCloseRef.current()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [enabled])

    const handleKeyDown = (e) => {
        if (e.key !== 'Tab') return
        const items = dialogRef.current?.querySelectorAll(FOCUSABLE)
        if (!items?.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
        }
    }

    return { dialogRef, handleKeyDown }
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, size = 'md', escEnabled = true }) {
    const titleId = useId()
    const { dialogRef, handleKeyDown } = useDialogBehavior({ onClose, enabled: escEnabled })

    return (
        <div
            className="adm-overlay"
            onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
            <div
                ref={dialogRef}
                className={`adm-dialog adm-dialog-${size}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onKeyDown={handleKeyDown}
            >
                <div className="adm-dialog-head">
                    <h2 id={titleId}>{title}</h2>
                    <button type="button" className="adm-close" onClick={onClose} aria-label="Close">
                        <PiXLight aria-hidden="true" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    )
}

/* ---------- Drawer (panel lateral) ---------- */
export function Drawer({ eyebrow, title, onClose, children, escEnabled = true }) {
    const titleId = useId()
    const { dialogRef, handleKeyDown } = useDialogBehavior({ onClose, enabled: escEnabled })

    return (
        <>
            <div className="adm-drawer-backdrop" onMouseDown={onClose} aria-hidden="true" />
            <aside
                ref={dialogRef}
                className="adm-drawer"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onKeyDown={handleKeyDown}
            >
                <div className="adm-drawer-head">
                    <div>
                        {eyebrow && <p className="adm-eyebrow">{eyebrow}</p>}
                        <h2 id={titleId}>{title}</h2>
                    </div>
                    <button type="button" className="adm-close" onClick={onClose} aria-label="Close">
                        <PiXLight aria-hidden="true" />
                    </button>
                </div>
                {children}
            </aside>
        </>
    )
}

/* ---------- Confirmación (reemplaza window.confirm) ---------- */
export function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy = false, onConfirm, onCancel }) {
    return (
        <Modal title={title} onClose={onCancel} size="sm">
            <p className="adm-confirm-text">{message}</p>
            <div className="adm-dialog-actions">
                <button type="button" className="adm-btn adm-btn-ghost" onClick={onCancel} data-autofocus>
                    Cancel
                </button>
                <button type="button" className="adm-btn adm-btn-danger" onClick={onConfirm} disabled={busy}>
                    <span>{busy && <i className="adm-spinner" aria-hidden="true" />}{confirmLabel}</span>
                </button>
            </div>
        </Modal>
    )
}

/* ---------- Interruptor ---------- */
export function Switch({ checked, onChange, label, disabled = false }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            className="adm-switch"
            onClick={onChange}
            disabled={disabled}
        >
            <span aria-hidden="true" />
        </button>
    )
}

/* ---------- Avisos (reemplaza alert) ---------- */
// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const [toast, setToast] = useState(null)
    const timer = useRef(null)

    const notify = useCallback((text, type = 'success') => {
        clearTimeout(timer.current)
        setToast({ text, type, id: Date.now() })
        timer.current = setTimeout(() => setToast(null), 4000)
    }, [])

    useEffect(() => () => clearTimeout(timer.current), [])

    return { toast, notify }
}

export function Toast({ toast }) {
    return (
        <div className="adm-toast-region" aria-live="polite">
            {toast && (
                <div key={toast.id} className={`adm-toast is-${toast.type}`}>
                    {toast.type === 'error'
                        ? <PiWarningCircleLight aria-hidden="true" />
                        : <PiCheckCircleLight aria-hidden="true" />}
                    <span>{toast.text}</span>
                </div>
            )}
        </div>
    )
}
