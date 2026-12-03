import { useEffect, useState } from 'react'

/** คอมโพเนนต์ตัวการ์ตูนกระต่ายของ Lifemate พร้อมระบบขยับลูกตาตามตำแหน่งเมาส์ */
export function BunnyMascot() {
  const [eyeSize, setEyeSize] = useState({ width: 5, height: 5 })

  useEffect(() => {
    function handleMouseMove(event: MouseEvent) {
      // คำนวณขนาดกล่อง .eye-ball (0-10px) เพื่อเลื่อนตำแหน่งรูม่านตาตามทิศทางของเคอร์เซอร์
      const docWidth = document.documentElement.clientWidth || window.innerWidth || 1
      const docHeight = document.documentElement.clientHeight || window.innerHeight || 1
      const dw = docWidth / 15
      const dh = docHeight / 15
      const width = Math.max(0, Math.min(10, event.clientX / dw))
      const height = Math.max(0, Math.min(10, event.clientY / dh))
      setEyeSize({ width, height })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div className="bunny" aria-hidden="true">
      <div className="ear">
        <div className="ear-inner" />
      </div>
      <div className="ear rgt">
        <div className="ear-inner" />
      </div>

      <div className="face">
        <div className="eye-white">
          <div className="eye-ball" style={eyeSize} />
        </div>
        <div className="eye-white rgt">
          <div className="eye-ball" style={eyeSize} />
        </div>
        <div className="cheek" />
        <div className="cheek rgt" />
        <div className="nose" />
        <div className="mouth" />
      </div>

      <div className="body" />
      <div className="foot">
        <div className="finger" />
      </div>
      <div className="foot rgt">
        <div className="finger" />
      </div>
    </div>
  )
}
