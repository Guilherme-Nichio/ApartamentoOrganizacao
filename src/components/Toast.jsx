import { createContext, useContext, useState, useCallback } from 'react'
import { IconCheck } from './Icons'

const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const show = useCallback((message, type = 'success') => {
    setToast({ message, type })
    clearTimeout(window.__toastTimer)
    window.__toastTimer = setTimeout(() => setToast(null), 2800)
  }, [])

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast.type === 'success' && <IconCheck size={18} />}
          {toast.message}
        </div>
      )}
    </ToastCtx.Provider>
  )
}
