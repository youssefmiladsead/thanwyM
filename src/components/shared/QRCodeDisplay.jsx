import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

export default function QRCodeDisplay({ value, size = 200, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || !value) return
    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#f1f5f9',
      },
      errorCorrectionLevel: 'H',
    })
  }, [value, size])

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="bg-slate-100 rounded-2xl p-3 shadow-xl">
        <canvas ref={canvasRef} className="rounded-xl" />
      </div>
    </div>
  )
}
