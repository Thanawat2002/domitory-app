'use client'
import { useState, useEffect, useCallback } from 'react'
import { Dormitory } from '@/types/dormitory'
import { supabase, rowToDormitory, dormitoryToRow } from '@/lib/supabase'

function generateId(): string {
  return `dorm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function useDormitories() {
  const [dormitories, setDormitories] = useState<Dormitory[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load all dormitories from Supabase
  const fetchAll = useCallback(async () => {
    setLoaded(false)
    const { data, error } = await supabase
      .from('dormitories')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase fetch error:', error)
      setError(error.message)
    } else {
      setDormitories((data ?? []).map(rowToDormitory))
      setError(null)
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const addDormitory = useCallback(
    async (data: Omit<Dormitory, 'id' | 'lastUpdated'>) => {
      const newDorm: Dormitory = {
        ...data,
        id: generateId(),
        lastUpdated: new Date().toISOString().split('T')[0],
      }
      const { error } = await supabase
        .from('dormitories')
        .insert(dormitoryToRow(newDorm))

      if (error) {
        console.error('Supabase insert error:', error)
        setError(error.message)
        return null
      }
      setDormitories((prev) => [newDorm, ...prev])
      return newDorm
    },
    [],
  )

  const updateDormitory = useCallback(
    async (id: string, data: Omit<Dormitory, 'id' | 'lastUpdated'>) => {
      const updated: Dormitory = {
        ...data,
        id,
        lastUpdated: new Date().toISOString().split('T')[0],
      }
      const { error } = await supabase
        .from('dormitories')
        .update(dormitoryToRow(updated))
        .eq('id', id)

      if (error) {
        console.error('Supabase update error:', error)
        setError(error.message)
        return
      }
      setDormitories((prev) => prev.map((d) => (d.id === id ? updated : d)))
    },
    [],
  )

  const deleteDormitory = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('dormitories')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase delete error:', error)
      setError(error.message)
      return
    }
    setDormitories((prev) => prev.filter((d) => d.id !== id))
  }, [])

  return { dormitories, loaded, error, addDormitory, updateDormitory, deleteDormitory, refetch: fetchAll }
}
