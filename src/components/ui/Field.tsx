import type { ReactNode } from 'react'

export interface FieldProps {
  label: string
  children: ReactNode
}

/** ตัวห่อช่องกรอกฟอร์มที่ผูก <label> เข้ากับอินพุตลูกโดยอัตโนมัติ */
export function Field({ label, children }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
