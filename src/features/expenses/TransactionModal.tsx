import type { FormEvent } from 'react'
import { Field } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import { translateCategory } from '@/i18n/translations'
import type { Transaction, TransactionKind } from '@/types/life'

export interface TransactionModalProps {
  draft: Omit<Transaction, 'id'>
  isEditing: boolean
  onChangeDraft: (next: Omit<Transaction, 'id'>) => void
  onChangeKind: (nextKind: TransactionKind) => void
  onSave: (event: FormEvent) => void
  onDelete?: () => void
  onClose: () => void
}

/** หน้าต่าง Modal สำหรับบันทึก แก้ไข และลบรายการรายรับหรือรายจ่าย */
export function TransactionModal({
  draft,
  isEditing,
  onChangeDraft,
  onChangeKind,
  onSave,
  onDelete,
  onClose,
}: TransactionModalProps) {
  const { language, t } = useLanguage()
  const availableCategories = draft.kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  return (
    <Modal
      title={isEditing ? t.expenses.editTransaction : t.expenses.addTransaction}
      onClose={onClose}
    >
      <form onSubmit={onSave} className="space-y-4">
        <div className="segmented w-full" role="group" aria-label={t.expenses.modal.typeAria}>
          <button
            type="button"
            aria-pressed={draft.kind === 'expense'}
            onClick={() => onChangeKind('expense')}
            className={`flex-1 ${draft.kind === 'expense' ? 'selected' : ''}`}
          >
            {t.expenses.modal.expense}
          </button>
          <button
            type="button"
            aria-pressed={draft.kind === 'income'}
            onClick={() => onChangeKind('income')}
            className={`flex-1 ${draft.kind === 'income' ? 'selected' : ''}`}
          >
            {t.expenses.modal.income}
          </button>
        </div>
        <Field label={t.expenses.modal.description}>
          <input
            autoFocus
            value={draft.name}
            onChange={(event) => onChangeDraft({ ...draft, name: event.target.value })}
            placeholder={t.expenses.modal.descriptionPlaceholder}
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t.expenses.modal.amount}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={draft.amount || ''}
              onChange={(event) => onChangeDraft({ ...draft, amount: Number(event.target.value) })}
              placeholder="0.00"
              required
            />
          </Field>
          <Field label={t.expenses.modal.date}>
            <input
              type="date"
              value={draft.date}
              onChange={(event) => onChangeDraft({ ...draft, date: event.target.value })}
              required
            />
          </Field>
        </div>
        <Field label={t.expenses.modal.category}>
          <select
            value={draft.category}
            onChange={(event) => onChangeDraft({ ...draft, category: event.target.value })}
          >
            {availableCategories.map((categoryOption) => (
              <option key={categoryOption} value={categoryOption}>
                {translateCategory(language, categoryOption)}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex gap-3 pt-2">
          {isEditing && onDelete && (
            <button
              type="button"
              className="danger-button"
              aria-label={t.expenses.modal.delete}
              onClick={onDelete}
            >
              <Icon name="trash" size={17} />
            </button>
          )}
          <button type="button" className="secondary-button ml-auto" onClick={onClose}>
            {t.expenses.modal.cancel}
          </button>
          <button type="submit" className="primary-button">
            {isEditing ? t.expenses.modal.save : t.expenses.modal.add}
          </button>
        </div>
      </form>
    </Modal>
  )
}
