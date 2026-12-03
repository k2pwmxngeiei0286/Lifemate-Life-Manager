let lastIssuedId = 0

/**
 * สร้างหมายเลข ID ที่ไม่ซ้ำกันและเพิ่มขึ้นตามลำดับ
 * ป้องกันปัญหา ID ชนกันเมื่อมีการสร้างหลายรายการในมิลลิวินาทีเดียวกัน
 */
export function createUniqueId(): number {
  const candidate = Date.now()
  lastIssuedId = candidate > lastIssuedId ? candidate : lastIssuedId + 1
  return lastIssuedId
}
