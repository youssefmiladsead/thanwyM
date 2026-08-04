import { createContext, useContext, useEffect, useState } from 'react'

const ChurchContext = createContext(null)
const STORAGE_KEY = 'activeChurch'

export function ChurchProvider({ children }) {
  const [church, setChurch] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      if (church) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(church))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // ignore storage errors
    }
  }, [church])

  const selectChurch = (churchId, name) => {
    const value = { churchId, name }
    setChurch(value)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      // ignore storage errors
    }
  }

  const clearChurch = () => {
    setChurch(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <ChurchContext.Provider value={{ church, selectChurch, clearChurch }}>
      {children}
    </ChurchContext.Provider>
  )
}

export function useChurch() {
  return useContext(ChurchContext)
}
