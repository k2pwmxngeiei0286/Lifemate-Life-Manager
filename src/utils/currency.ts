/** ตัวจัดรูปแบบสกุลเงิน USD ที่สร้างไว้ครั้งเดียวเพื่อนำกลับมาใช้ซ้ำ */
const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

/** แปลงตัวเลขจำนวนเงินเป็นข้อความสกุลเงิน USD (เช่น $1,250.00) */
export function formatMoney(value: number): string {
  return USD_FORMATTER.format(value)
}
