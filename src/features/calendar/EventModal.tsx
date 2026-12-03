import type { FormEvent } from 'react'
import { Field } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EVENT_TYPES } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { EventItem } from '@/types/life'
import { isEventType } from './calendarUtils'

export interface EventModalProps {
  editing: EventItem
  onChange: (next: EventItem) => void
  onSave: (event: FormEvent) => void
  onDelete: (id: number) => void
  onClose: () => void
}

/** หน้าต่าง Modal สำหรับเพิ่ม แก้ไข และลบกิจกรรมในปฏิทิน */
export function EventModal({ editing, onChange, onSave, onDelete, onClose }: EventModalProps) {
  const { t } = useLanguage()

  return (
    <Modal title={editing.id ? t.calendar.editEvent : t.calendar.newEvent} onClose={onClose}>
      <form onSubmit={onSave} className="space-y-4">
        <Field label={t.calendar.modal.eventName}>
          <input
            autoFocus
            value={editing.title}
            onChange={(event) => onChange({ ...editing, title: event.target.value })}
            placeholder={t.calendar.modal.eventNamePlaceholder}
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t.calendar.modal.date}>
            <input
              type="date"
              value={editing.date}
              onChange={(event) => onChange({ ...editing, date: event.target.value })}
              required
            />
          </Field>
          <Field label={t.calendar.modal.time}>
            <input
              type="time"
              value={editing.time}
              onChange={(event) => onChange({ ...editing, time: event.target.value })}
              required
            />
          </Field>
        </div>
        <Field label={t.calendar.modal.category}>
          <select
            value={editing.type}
            onChange={(event) => {
              const nextType = event.target.value
              if (isEventType(nextType)) {
                onChange({ ...editing, type: nextType })
              }
            }}
          >
            {EVENT_TYPES.map((eventType) => (
              <option key={eventType} value={eventType}>
                {t.calendar.eventTypes[eventType]}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex gap-3 pt-2">
          {editing.id > 0 && (
            <button
              type="button"
              className="danger-button"
              aria-label={t.calendar.deleteEvent}
              onClick={() => onDelete(editing.id)}
            >
              <Icon name="trash" size={17} />
            </button>
          )}
          <button type="button" className="secondary-button ml-auto" onClick={onClose}>
            {t.calendar.modal.cancel}
          </button>
          <button type="submit" className="primary-button">
            {t.calendar.modal.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
