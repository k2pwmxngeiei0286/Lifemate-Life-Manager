import { type FormEvent, useState } from 'react'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useLanguage } from '@/i18n/LanguageContext'
import type { UserProfile } from '@/types/life'

export interface ProfileModalProps {
  profile: UserProfile
  onSaveProfile: (nextName: string) => void
  onExportData: () => void
  onResetDemoData: () => void
  onLogout: () => void
  onClose: () => void
}

/** หน้าต่างตั้งค่าโปรไฟล์ผู้ใช้ การเปลี่ยนภาษา ส่งออก JSON รีเซ็ตข้อมูล และออกจากระบบ */
export function ProfileModal({
  profile,
  onSaveProfile,
  onExportData,
  onResetDemoData,
  onLogout,
  onClose,
}: ProfileModalProps) {
  const { language, setLanguage, t } = useLanguage()
  const [draftName, setDraftName] = useState(profile.name)
  const [confirmingReset, setConfirmingReset] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = draftName.trim()
    if (!trimmed) {
      return
    }
    onSaveProfile(trimmed)
    onClose()
  }

  return (
    <Modal title={t.profile.title} onClose={onClose}>
      <div className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label={t.profile.displayName}>
            <input
              autoFocus
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              placeholder={t.profile.displayNamePlaceholder}
              required
            />
          </Field>

          <div>
            <span className="mb-2 block text-xs font-bold text-[#756763]">
              {t.profile.language}
            </span>
            <div className="segmented w-full" role="group" aria-label={t.profile.language}>
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className={`flex-1 ${language === 'en' ? 'selected' : ''}`}
              >
                English ({t.app.switchToEnglish})
              </button>
              <button
                type="button"
                aria-pressed={language === 'th'}
                onClick={() => setLanguage('th')}
                className={`flex-1 ${language === 'th' ? 'selected' : ''}`}
              >
                ภาษาไทย ({t.app.switchToThai})
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="primary-button">
              {t.profile.save}
            </button>
          </div>
        </form>

        <div className="border-t border-line pt-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
            {t.profile.dataSection}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onExportData} className="secondary-button">
              {t.profile.exportJson}
            </button>
            {!confirmingReset && (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="danger-button"
              >
                {t.profile.resetDemo}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose()
                onLogout()
              }}
              className="secondary-button ml-auto"
            >
              {t.auth.logout}
            </button>
          </div>

          {confirmingReset && (
            <div className="mt-3 rounded-2xl border border-coral/30 bg-blush/50 p-3">
              <p className="text-xs font-semibold text-ink">{t.profile.confirmResetDemo}</p>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="secondary-button"
                >
                  {t.notes.modal.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData()
                    onClose()
                  }}
                  className="danger-button"
                >
                  {t.profile.resetDemo}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
