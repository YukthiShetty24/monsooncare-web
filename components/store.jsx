'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { examples } from '../lib/inspections.mjs'

const InspectionContext = createContext(null)
const storageKey = 'monsooncare-inspections-v1'

export function InspectionProvider({ children }) {
  const [records, setRecords] = useState(examples)
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState('')

  useEffect(() => {
    function load() {
      try {
        const saved = localStorage.getItem(storageKey)
        const parsed = saved ? JSON.parse(saved) : examples
        if (Array.isArray(parsed)) setRecords(parsed)
      } catch {
        setStorageError('Saved reports could not be loaded on this device.')
      }
      setReady(true)
    }
    load()
    function sync(event) {
      if (event.key === storageKey) load()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function commit(transform) {
    try {
      const saved = localStorage.getItem(storageKey)
      const current = saved ? JSON.parse(saved) : examples
      const next = transform(current)
      localStorage.setItem(storageKey, JSON.stringify(next))
      setRecords(next)
      setStorageError('')
      return true
    } catch {
      setStorageError('Changes could not be saved on this device.')
      return false
    }
  }

  function save(record) {
    if (record.id) {
      return commit(current => current.map(item => item.id === record.id ? record : item))
    }
    const created = { ...record, id: crypto.randomUUID(), createdAt: Date.now() }
    return commit(current => [created, ...current])
  }

  function remove(id) {
    return commit(current => current.filter(record => record.id !== id))
  }

  return <InspectionContext.Provider value={{ records, ready, storageError, save, remove }}>
    {children}
  </InspectionContext.Provider>
}

export function useInspections() {
  return useContext(InspectionContext)
}
