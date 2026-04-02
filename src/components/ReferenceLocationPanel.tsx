'use client'
import { useState, useEffect, useRef } from 'react'
import { MapPin, X, Loader2, Navigation } from 'lucide-react'
import { ReferenceLocation } from '@/types/dormitory'
import { geocodeAddress, NominatimResult } from '@/lib/nominatim'

interface ReferenceLocationPanelProps {
  locations: ReferenceLocation[]
  onChange: (locations: ReferenceLocation[]) => void
}

const LABEL_PRESETS = ['ออฟฟิศ', 'มหาวิทยาลัย', 'ยิม', 'ห้างสรรพสินค้า', 'บ้านเพื่อน']

const QUICK_LOCATIONS: { label: string; address: string; lat: number; lng: number }[] = [
  { label: 'Central World', address: 'CentralWorld, ถนนราชดำริ, ปทุมวัน, กรุงเทพมหานคร', lat: 13.7470, lng: 100.5392 },
]

export default function ReferenceLocationPanel({ locations, onChange }: ReferenceLocationPanelProps) {
  const [query, setQuery] = useState('')
  const [label, setLabel] = useState('ออฟฟิศ')
  const [results, setResults] = useState<NominatimResult[]>([])
  const [loading, setLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Debounced autocomplete
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim() || query.length < 2) {
      setResults([])
      setShowDropdown(false)
      return
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await geocodeAddress(query)
        setResults(data)
        setShowDropdown(data.length > 0)
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }, 500)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectResult = (r: NominatimResult) => {
    onChange([...locations, {
      id: `ref-${Date.now()}`,
      label,
      address: r.display_name,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
    }])
    setQuery('')
    setResults([])
    setShowDropdown(false)
    setLabel('ออฟฟิศ')
  }

  const remove = (id: string) => onChange(locations.filter((l) => l.id !== id))

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Navigation className="w-4 h-4 text-sky-600" />
        <h2 className="font-semibold text-slate-900 text-sm">ที่อ้างอิง (ออฟฟิศ / มหาวิทยาลัย)</h2>
      </div>

      {/* Existing locations */}
      {locations.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="flex items-center gap-1.5 bg-sky-50 border border-sky-200 text-sky-800 text-xs px-2.5 py-1.5 rounded-full"
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="font-medium">{loc.label}</span>
              <span className="text-sky-500 max-w-[120px] truncate">{loc.address.split(',')[0]}</span>
              <button onClick={() => remove(loc.id)} className="ml-1 text-sky-400 hover:text-red-500">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search row */}
      <div className="flex gap-2" ref={wrapperRef}>
        <select
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white shrink-0"
        >
          {LABEL_PRESETS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <div className="flex-1 relative">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="พิมพ์ชื่อสถานที่ หรือที่อยู่..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setShowDropdown(true) }}
              onFocus={() => results.length > 0 && setShowDropdown(true)}
              onKeyDown={(e) => e.key === 'Escape' && setShowDropdown(false)}
              className="w-full pl-9 pr-9 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {loading
                ? <Loader2 className="w-4 h-4 text-sky-500 animate-spin" />
                : query
                  ? <button type="button" onClick={() => { setQuery(''); setResults([]); setShowDropdown(false) }}>
                      <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                    </button>
                  : null
              }
            </div>
          </div>

          {/* Dropdown */}
          {showDropdown && results.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
              {results.slice(0, 6).map((r) => (
                <button
                  key={r.place_id}
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); selectResult(r) }}
                  className="w-full text-left px-3 py-2.5 hover:bg-sky-50 border-b border-slate-100 last:border-0 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-sky-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm text-slate-800 font-medium leading-tight">
                        {r.display_name.split(',')[0]}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                        {r.display_name.split(',').slice(1).join(',').trim()}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick-add presets */}
      <div className="flex flex-wrap gap-1.5 mt-2">
        {QUICK_LOCATIONS.filter((q) => !locations.some((l) => l.label === q.label)).map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => onChange([...locations, { id: `ref-${Date.now()}`, ...q }])}
            className="text-xs px-2.5 py-1 rounded-full border border-slate-200 text-slate-500 hover:border-sky-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
          >
            + {q.label}
          </button>
        ))}
      </div>

      {locations.length === 0 && QUICK_LOCATIONS.length === 0 && (
        <p className="text-xs text-slate-400 mt-2">
          เพิ่มที่อ้างอิงเพื่อคำนวณระยะทางและต้นทุนการเดินทาง
        </p>
      )}
    </div>
  )
}
