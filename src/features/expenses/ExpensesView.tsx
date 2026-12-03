import { type Dispatch, type FormEvent, type SetStateAction, useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { SummaryCard } from '@/components/ui/SummaryCard'
import { DEFAULT_EXPENSE_CATEGORY, DEFAULT_INCOME_CATEGORY } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import { translateCategory } from '@/i18n/translations'
import type { Transaction, TransactionKind } from '@/types/life'
import { formatMoney } from '@/utils/currency'
import { formatISODate } from '@/utils/date'
import { createUniqueId } from '@/utils/id'
import { TransactionModal } from './TransactionModal'
import {
  buildDonutBackground,
  createInitialTransactionDraft,
  EXPENSE_FILTERS,
  summarizeTransactions,
} from './expenseUtils'

export interface ExpensesViewProps {
  transactions: Transaction[]
  setTransactions: Dispatch<SetStateAction<Transaction[]>>
  onRegisterUndo: (label: string, restore: () => void) => void
}

/** หน้าสรุปการเงิน: ยอดคงเหลือ รายรับ รายจ่าย รายการล่าสุด และสัดส่วนค่าใช้จ่ายตามหมวดหมู่ */
export function ExpensesView({ transactions, setTransactions, onRegisterUndo }: ExpensesViewProps) {
  const { language, locale, t } = useLanguage()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [kind, setKind] = useState<'all' | 'income' | 'expense'>('all')
  const [draft, setDraft] = useState<Omit<Transaction, 'id'>>(createInitialTransactionDraft)

  const { income, incomeCount, expenses, categories } = useMemo(
    () => summarizeTransactions(transactions),
    [transactions],
  )
  const filtered = useMemo(
    () =>
      transactions
        .filter((item) => kind === 'all' || item.kind === kind)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, kind],
  )

  const donutBackground = buildDonutBackground(categories.slice(0, 4), expenses)
  const balanceStatus = income >= expenses ? t.expenses.onTrack : t.expenses.aboveIncome
  const expenseRatioHelper =
    income > 0
      ? t.expenses.incomeRatio(Math.round((expenses / income) * 100))
      : expenses > 0
        ? t.expenses.noIncomeLogged
        : t.expenses.incomeRatio(0)
  const topCategoryAmount = categories[0]?.[1] ?? 0

  const closeModal = () => {
    setModalOpen(false)
    setEditingId(null)
    setDraft(createInitialTransactionDraft())
  }

  const openAdd = () => {
    setEditingId(null)
    setDraft(createInitialTransactionDraft())
    setModalOpen(true)
  }

  const openEdit = (item: Transaction) => {
    setEditingId(item.id)
    setDraft({
      name: item.name,
      category: item.category,
      amount: item.amount,
      date: item.date,
      kind: item.kind,
    })
    setModalOpen(true)
  }

  const changeDraftKind = (nextKind: TransactionKind) => {
    setDraft((prev) => {
      if (prev.kind === nextKind) {
        return prev
      }
      return {
        ...prev,
        kind: nextKind,
        category: nextKind === 'income' ? DEFAULT_INCOME_CATEGORY : DEFAULT_EXPENSE_CATEGORY,
      }
    })
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    const trimmedName = draft.name.trim()
    if (!trimmedName || !Number.isFinite(draft.amount) || draft.amount <= 0) {
      return
    }
    if (editingId !== null) {
      setTransactions((all) =>
        all.map((item) =>
          item.id === editingId ? { ...draft, name: trimmedName, id: editingId } : item,
        ),
      )
      closeModal()
      return
    }
    setTransactions((all) => [{ ...draft, name: trimmedName, id: createUniqueId() }, ...all])
    closeModal()
  }

  const deleteTransaction = (id: number) => {
    const target = transactions.find((item) => item.id === id)
    if (!target) {
      return
    }
    setTransactions((all) => all.filter((current) => current.id !== id))
    if (editingId === id) {
      closeModal()
    }
    onRegisterUndo(target.name, () => {
      setTransactions((all) => (all.some((item) => item.id === target.id) ? all : [target, ...all]))
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-muted">{t.expenses.subtitle}</p>
        </div>
        <button type="button" className="primary-button" onClick={openAdd}>
          <Icon name="plus" size={17} /> {t.expenses.addTransaction}
        </button>
      </div>

      <div className="summary-grid">
        <div className="balance-card">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-white/70">
            {t.expenses.availableBalance}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">
            {formatMoney(income - expenses)}
          </p>
          <p className="mt-4 text-xs text-white/70">{t.expenses.balanceHelper(balanceStatus)}</p>
          <div className="balance-orb" aria-hidden="true" />
        </div>
        <SummaryCard
          label={t.expenses.income}
          value={income}
          icon="arrowDown"
          tone="mint"
          helper={t.expenses.incomeEntries(incomeCount)}
        />
        <SummaryCard
          label={t.expenses.expenses}
          value={expenses}
          icon="arrowUp"
          tone="pink"
          helper={expenseRatioHelper}
        />
      </div>

      <div className="expense-layout">
        <section className="rounded-[28px] bg-white p-5 shadow-card md:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold">{t.expenses.recentActivity}</h2>
              <p className="text-xs text-muted">{t.expenses.recentSubtitle}</p>
            </div>
            <div
              className="segmented segmented--sm"
              role="group"
              aria-label={t.expenses.filterAria}
            >
              {EXPENSE_FILTERS.map((filterKind) => (
                <button
                  key={filterKind}
                  type="button"
                  aria-pressed={kind === filterKind}
                  onClick={() => setKind(filterKind)}
                  className={kind === filterKind ? 'selected' : ''}
                >
                  {t.expenses.filters[filterKind]}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-line">
            {filtered.map((item) => (
              <div key={item.id} className="transaction-row group">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div
                    className={`transaction-icon ${
                      item.kind === 'income' ? 'bg-[#dff1e8] text-[#3b7c61]' : 'bg-blush text-coral'
                    }`}
                  >
                    <Icon name={item.kind === 'income' ? 'arrowDown' : 'arrowUp'} size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{item.name}</div>
                    <div className="mt-1 text-xs text-muted">
                      {translateCategory(language, item.category)} ·{' '}
                      {formatISODate(
                        item.date,
                        {
                          month: 'short',
                          day: 'numeric',
                        },
                        item.date,
                        locale,
                      )}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold ${item.kind === 'income' ? 'text-[#36765b]' : ''}`}
                  >
                    {item.kind === 'income' ? '+' : '−'}
                    {formatMoney(item.amount)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteTransaction(item.id)}
                  className="text-muted opacity-100 transition hover:text-coral focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  aria-label={t.expenses.deleteTransaction(item.name)}
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="py-10 text-center text-sm text-muted">{t.expenses.emptyFilter}</div>
            )}
          </div>
        </section>

        <aside className="panel-card panel-card--lg">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.15em] text-coral">
                {t.expenses.spending}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{t.expenses.byCategory}</h2>
            </div>
            <span className="text-xs text-muted">{t.expenses.allTime}</span>
          </div>
          <div className="my-6 flex justify-center">
            <div
              className="donut"
              role="img"
              aria-label={t.expenses.donutAria(formatMoney(expenses))}
              style={{
                background: donutBackground,
              }}
            >
              <div>
                <span className="text-xs text-muted">{t.expenses.total}</span>
                <strong>{formatMoney(expenses)}</strong>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {categories.slice(0, 4).map(([category, amount], index) => {
              const barWidthPercent =
                topCategoryAmount > 0
                  ? Math.min(100, Math.max(8, (amount / topCategoryAmount) * 100))
                  : 0
              return (
                <div key={category}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-bold">{translateCategory(language, category)}</span>
                    <span className="text-muted">{formatMoney(amount)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className={`h-full rounded-full bar-${index}`}
                      style={{
                        width: `${barWidthPercent}%`,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </aside>
      </div>

      {modalOpen && (
        <TransactionModal
          draft={draft}
          isEditing={editingId !== null}
          onChangeDraft={setDraft}
          onChangeKind={changeDraftKind}
          onSave={save}
          onDelete={editingId !== null ? () => deleteTransaction(editingId) : undefined}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
