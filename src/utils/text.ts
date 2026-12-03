/** แปลงตัวอักษรตัวแรกของข้อความให้เป็นตัวพิมพ์ใหญ่ (คืนค่าเดิมหากข้อความว่าง) */
export function capitalizeFirst(value: string): string {
  if (!value) {
    return value
  }
  return value[0].toUpperCase() + value.slice(1)
}
