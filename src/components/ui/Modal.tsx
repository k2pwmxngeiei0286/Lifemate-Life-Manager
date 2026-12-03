import { type ReactNode, useEffect, useId, useRef } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useLanguage } from '@/i18n/LanguageContext'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export interface ModalProps {
  title: string
  children: ReactNode
  onClose: () => void
}

/** กล่องหน้าต่างป๊อปอัปกลางหน้าจอ (รองรับปิดด้วย Escape, Tab focus trap และคืนโฟกัสอย่างปลอดภัย) */
export function Modal({ title, children, onClose }: ModalProps) {
  const { t } = useLanguage()
  const titleId = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const card = cardRef.current

    // หากยังไม่มีองค์ประกอบภายใน Modal ที่ได้รับโฟกัส (เช่น ไม่มี autoFocus) ให้โฟกัสการ์ดไว้ก่อน
    if (card && !card.contains(document.activeElement)) {
      card.focus()
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !card) {
        return
      }

      const focusable = Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        card.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !card.contains(active)) {
          event.preventDefault()
          last.focus()
        }
        return
      }

      if (active === last || !card.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (previousFocus?.isConnected) {
        previousFocus.focus()
      }
    }
  }, [])

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) {
          onClose()
        }
      }}
    >
      <div ref={cardRef} tabIndex={-1} className="modal-card outline-none">
        <div className="mb-6 flex items-center justify-between">
          <h2 id={titleId} className="font-display text-2xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t.common.close}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
