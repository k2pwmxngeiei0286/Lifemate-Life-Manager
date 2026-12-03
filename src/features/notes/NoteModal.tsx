import type { FormEvent } from 'react'
import { Field } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { NOTE_COLORS } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { Note } from '@/types/life'

export interface NoteModalProps {
  editingNote: Note
  onChange: (next: Note) => void
  onSave: (event: FormEvent) => void
  onDelete: (id: number) => void
  onClose: () => void
}

/** หน้าต่าง Modal สำหรับสร้าง แก้ไข และลบการ์ดโน้ต */
export function NoteModal({ editingNote, onChange, onSave, onDelete, onClose }: NoteModalProps) {
  const { t } = useLanguage()

  return (
    <Modal title={editingNote.id ? t.notes.editNote : t.notes.newNote} onClose={onClose}>
      <form onSubmit={onSave} className="space-y-4">
        <Field label={t.notes.modal.title}>
          <input
            autoFocus
            value={editingNote.title}
            onChange={(event) => onChange({ ...editingNote, title: event.target.value })}
            placeholder={t.notes.modal.titlePlaceholder}
            required
          />
        </Field>
        <Field label={t.notes.modal.body}>
          <textarea
            rows={7}
            value={editingNote.body}
            onChange={(event) => onChange({ ...editingNote, body: event.target.value })}
            placeholder={t.notes.modal.bodyPlaceholder}
          />
        </Field>
        <div>
          <span className="mb-2 block text-xs font-bold text-muted">{t.notes.modal.color}</span>
          <div className="flex gap-2">
            {NOTE_COLORS.map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => onChange({ ...editingNote, color })}
                className={`h-8 w-8 rounded-full note-${color} ${
                  editingNote.color === color ? 'ring-2 ring-ink ring-offset-2' : ''
                }`}
                aria-pressed={editingNote.color === color}
                aria-label={t.notes.modal.colorAria(t.notes.colors[color])}
              />
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          {editingNote.id > 0 && (
            <button
              type="button"
              className="danger-button"
              aria-label={t.notes.deleteNote}
              onClick={() => onDelete(editingNote.id)}
            >
              <Icon name="trash" size={17} />
            </button>
          )}
          <button type="button" className="secondary-button ml-auto" onClick={onClose}>
            {t.notes.modal.cancel}
          </button>
          <button type="submit" className="primary-button">
            {t.notes.modal.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
