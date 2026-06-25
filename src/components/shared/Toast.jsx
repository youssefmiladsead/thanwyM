import { useEffect, useState } from 'react'

export function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 300)
    }, 3500)
    return () => clearTimeout(t)
  }, [onClose])

  const styles = {
    success: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
    error: 'bg-red-500/20 border-red-500/40 text-red-300',
    warning: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
    info: 'bg-sky-500/20 border-sky-500/40 text-sky-300',
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl border
        backdrop-blur-sm shadow-2xl flex items-center gap-3 max-w-sm w-full mx-4
        transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}
        ${styles[type]}`}
    >
      <span className="text-lg font-bold">{icons[type]}</span>
      <span className="text-sm font-medium flex-1">{message}</span>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300) }} className="opacity-60 hover:opacity-100">✕</button>
    </div>
  )
}

export function useToast() {
  const [toasts, setToasts] = useState([])

  const show = (message, type = 'success') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
  }

  const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id))

  const ToastContainer = () => (
    <div className="fixed top-0 left-0 right-0 z-50 flex flex-col gap-2 p-4 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast message={t.message} type={t.type} onClose={() => remove(t.id)} />
        </div>
      ))}
    </div>
  )

  return { show, ToastContainer }
}
