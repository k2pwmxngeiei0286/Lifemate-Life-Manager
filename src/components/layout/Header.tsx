import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useLanguage } from '@/i18n/LanguageContext'
import type { View } from '@/types/life'

export interface AppNotification {
  id: string
  title: string
  targetView: View
}

export interface HeaderProps {
  title: string
  subtitle: string
  onMenu: () => void
  notifications: AppNotification[]
  onSelectNotification: (view: View) => void
  onDismissNotifications: () => void
}

/** แถบส่วนหัวด้านบนของหน้า แสดงชื่อหน้า คำอธิบาย ปุ่มสลับภาษา การแจ้งเตือนจริง และสถานะการบันทึก */
export function Header({
  title,
  subtitle,
  onMenu,
  notifications,
  onSelectNotification,
  onDismissNotifications,
}: HeaderProps) {
  const { language, setLanguage, t } = useLanguage()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!notificationsOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
      }
    }

    function handlePointerDown(event: MouseEvent) {
      const container = popoverRef.current
      if (!container) {
        return
      }
      if (event.target instanceof Node && !container.contains(event.target)) {
        setNotificationsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handlePointerDown)
    }
  }, [notificationsOpen])

  return (
    <header className="flex min-h-[84px] items-center justify-between gap-4 border-b border-line px-5 md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="icon-button lg:hidden"
          onClick={onMenu}
          aria-label={t.nav.openMenu}
        >
          <Icon name="menu" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display truncate text-[25px] font-semibold leading-tight text-ink md:text-[30px]">
            {title}
          </h1>
          <p className="truncate text-xs text-muted md:text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="segmented segmented--sm" role="group" aria-label={t.app.languageLabel}>
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => setLanguage('en')}
            className={language === 'en' ? 'selected' : ''}
          >
            {t.app.switchToEnglish}
          </button>
          <button
            type="button"
            aria-pressed={language === 'th'}
            onClick={() => setLanguage('th')}
            className={language === 'th' ? 'selected' : ''}
          >
            {t.app.switchToThai}
          </button>
        </div>

        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            className="icon-button relative"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label={t.header.notifications}
            aria-expanded={notificationsOpen}
          >
            <Icon name="bell" size={19} />
            {notifications.length > 0 && (
              <span
                className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-coral"
                aria-hidden="true"
              />
            )}
          </button>

          {notificationsOpen && (
            <div
              role="region"
              aria-label={t.header.notificationsTitle}
              className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-line bg-white p-4 shadow-card sm:w-80"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-ink">{t.header.notificationsTitle}</h2>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onDismissNotifications()
                      setNotificationsOpen(false)
                    }}
                    className="text-xs font-bold text-coral hover:underline"
                  >
                    {t.header.dismissAll}
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted">{t.header.noNotifications}</p>
              ) : (
                <div className="space-y-2">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectNotification(item.targetView)
                        setNotificationsOpen(false)
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl bg-cream/70 px-3 py-2.5 text-left text-xs transition hover:bg-blush/60"
                    >
                      <span className="min-w-0 flex-1 font-semibold text-ink">{item.title}</span>
                      <span className="shrink-0 font-bold text-coral">{t.header.openView}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold shadow-sm sm:flex">
          <span className="h-2 w-2 rounded-full bg-mint" aria-hidden="true" /> {t.app.allSynced}
        </div>
      </div>
    </header>
  )
}
