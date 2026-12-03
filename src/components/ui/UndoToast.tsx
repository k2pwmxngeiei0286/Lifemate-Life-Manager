import { useEffect, useRef } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useLanguage } from '@/i18n/LanguageContext'

const UNDO_TOAST_DURATION_MS = 5000

export interface UndoToastProps {
  toastId: number
  message: string
  onUndo: () => void
  onDismiss: () => void
}

/** แถบแจ้งเตือนด้านล่างหลังลบข้อมูล พร้อมปุ่มเลิกทำ (ปิดอัตโนมัติใน 5 วินาที) */
export function UndoToast({ toastId, message, onUndo, onDismiss }: UndoToastProps) {
  const { t } = useLanguage()
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismissRef.current()
    }, UNDO_TOAST_DURATION_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [toastId])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lg"
    >
      <span className="min-w-0 flex-1 truncate">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="shrink-0 rounded-lg bg-coral px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-90"
      >
        {t.common.undo}
      </button>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 rounded-full p-1 text-white/70 transition hover:text-white"
        aria-label={t.common.close}
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  )
}
