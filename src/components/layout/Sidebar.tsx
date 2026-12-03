import { Icon } from '@/components/ui/Icon'
import { NAV_ITEMS } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { View } from '@/types/life'

export interface SidebarProps {
  active: View
  onChange: (view: View) => void
  open: boolean
  onClose: () => void
  completedTodos: number
  totalTodos: number
  userName: string
  onOpenProfile: () => void
  onLogout: () => void
}

/** แถบเมนูด้านซ้ายพร้อมโลโก้ รายการนำทางหลัก การ์ดสรุป Daily glow โปรไฟล์ผู้ใช้ และปุ่มออกจากระบบ */
export function Sidebar({
  active,
  onChange,
  open,
  onClose,
  completedTodos,
  totalTodos,
  userName,
  onOpenProfile,
  onLogout,
}: SidebarProps) {
  const { t } = useLanguage()
  const progressPercent = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0
  const avatarInitial = userName.trim()[0]?.toUpperCase() ?? 'L'

  const navLabels: Record<View, string> = {
    home: t.nav.assistant,
    calendar: t.nav.calendar,
    notes: t.nav.notes,
    expenses: t.nav.expenses,
  }

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-[#302522]/25 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-label={t.nav.closeMenu}
        />
      )}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label={t.nav.sidebarAria}>
        <div className="flex items-center gap-3 px-2">
          <div className="logo-mark">
            <Icon name="heart" size={20} />
          </div>
          <div>
            <div className="font-display text-[25px] font-semibold leading-none text-ink">
              Lifemate
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[.22em] text-muted">
              {t.app.brandSubtitle}
            </div>
          </div>
        </div>

        <nav className="mt-10 space-y-2" aria-label={t.nav.navAria}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active === item.id ? 'nav-active' : ''}`}
              aria-current={active === item.id ? 'page' : undefined}
              onClick={() => {
                onChange(item.id)
                onClose()
              }}
            >
              <Icon name={item.icon} size={19} />
              <span>{navLabels[item.id]}</span>
              {item.id === 'home' && (
                <span className="ml-auto h-2 w-2 rounded-full bg-coral" aria-hidden="true" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="mb-5 rounded-[22px] bg-[#f8deda] p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold">
              <Icon name="sun" size={17} /> {t.sidebar.dailyGlow}
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-white/60"
              role="progressbar"
              aria-label={t.sidebar.dailyGlowProgressAria}
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-coral transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {t.sidebar.intentionsProgress(completedTodos, totalTodos)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenProfile()
              onClose()
            }}
            className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white"
          >
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#d9b7e8] font-display font-bold text-[#61466d]">
              {avatarInitial}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">{userName}</div>
              <div className="text-xs text-muted">{t.app.freePlan}</div>
            </div>
            <Icon name="more" size={18} className="ml-auto text-muted" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onLogout()
            }}
            className="mt-2 w-full rounded-xl border border-line bg-white/80 py-2 text-xs font-bold text-[#6f625f] transition hover:border-coral hover:bg-blush hover:text-coral"
          >
            {t.auth.logout}
          </button>
        </div>
      </aside>
    </>
  )
}
