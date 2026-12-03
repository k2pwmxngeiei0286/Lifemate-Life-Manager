import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/types/life'
import { formatMoney } from '@/utils/currency'

export interface SummaryCardProps {
  label: string
  value: number
  icon: IconName
  tone: string
  helper: string
}

/** การ์ดแสดงตัวเลขสรุปทางการเงินพร้อมไอคอนและข้อความกำกับ */
export function SummaryCard({ label, value, icon, tone, helper }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <div className={`summary-icon ${tone}`}>
        <Icon name={icon} />
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-[.12em] text-muted">{label}</p>
        <p className="mt-1 font-display text-3xl font-semibold">{formatMoney(value)}</p>
        <p className="mt-3 text-xs text-muted">{helper}</p>
      </div>
    </div>
  )
}
