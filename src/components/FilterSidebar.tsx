'use client'
import { useState } from 'react'
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react'
import { FilterState, RoomType } from '@/types/dormitory'
import { cn, formatBaht } from '@/lib/utils'

interface FilterSidebarProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
  totalResults: number
}

const roomTypeOptions: { value: RoomType; label: string }[] = [
  { value: 'single', label: 'เดี่ยว' },
  { value: 'double', label: 'คู่' },
  { value: 'studio', label: 'สตูดิโอ' },
]

const amenityOptions: { key: keyof FilterState['amenities']; label: string }[] = [
  { key: 'airConditioner', label: 'แอร์' },
  { key: 'furniture', label: 'เฟอร์นิเจอร์ครบ' },
  { key: 'refrigerator', label: 'ตู้เย็น' },
  { key: 'microwave', label: 'ไมโครเวฟ' },
  { key: 'privateBathroom', label: 'ห้องน้ำในห้อง' },
  { key: 'waterHeater', label: 'เครื่องทำน้ำอุ่น' },
  { key: 'tv', label: 'ทีวี' },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3 text-sm font-semibold text-slate-700"
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  )
}

export default function FilterSidebar({ filters, onChange, totalResults }: FilterSidebarProps) {
  const [showMobile, setShowMobile] = useState(false)

  const update = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch })

  const toggleRoomType = (type: RoomType) => {
    const next = filters.roomTypes.includes(type)
      ? filters.roomTypes.filter((t) => t !== type)
      : [...filters.roomTypes, type]
    update({ roomTypes: next })
  }

  const toggleAmenity = (key: keyof FilterState['amenities']) => {
    const current = filters.amenities[key]
    update({ amenities: { ...filters.amenities, [key]: current ? undefined : true } })
  }

  const resetFilters = () => {
    onChange({
      search: '',
      priceMin: 0,
      priceMax: 30000,
      roomTypes: [],
      maxDistanceKm: 50,
      amenities: {},
      wifi: null,
      petsAllowed: null,
      nearbyPublicTransport: null,
      parkingCar: null,
      parkingMotorcycle: null,
    })
  }

  const content = (
    <div className="space-y-0">
      {/* Search */}
      <div className="pb-4 border-b border-slate-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อหอพัก หรือย่าน..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
          {filters.search && (
            <button
              onClick={() => update({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Price range */}
      <Section title="ช่วงราคา (บาท/เดือน)">
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-slate-500 mb-1 block">ต่ำสุด</label>
              <input
                type="number"
                min={0}
                max={filters.priceMax}
                step={500}
                value={filters.priceMin}
                onChange={(e) => update({ priceMin: Number(e.target.value) })}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-slate-500 mb-1 block">สูงสุด</label>
              <input
                type="number"
                min={filters.priceMin}
                step={500}
                value={filters.priceMax}
                onChange={(e) => update({ priceMax: Number(e.target.value) })}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
          <div className="text-xs text-slate-400 text-center">
            {formatBaht(filters.priceMin)} — {formatBaht(filters.priceMax)}
          </div>
        </div>
      </Section>

      {/* Room type */}
      <Section title="ประเภทห้อง">
        <div className="flex flex-wrap gap-2">
          {roomTypeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggleRoomType(opt.value)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
                filters.roomTypes.includes(opt.value)
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-sky-400',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Distance */}
      <Section title="ระยะทางสูงสุดจากที่อ้างอิง">
        <div className="space-y-2">
          <input
            type="range"
            min={1}
            max={50}
            value={filters.maxDistanceKm}
            onChange={(e) => update({ maxDistanceKm: Number(e.target.value) })}
            className="w-full accent-sky-600"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>1 กม.</span>
            <span className="font-medium text-sky-700">{filters.maxDistanceKm} กม.</span>
            <span>50 กม.</span>
          </div>
        </div>
      </Section>

      {/* Amenities */}
      <Section title="สิ่งอำนวยความสะดวก">
        <div className="space-y-2">
          {amenityOptions.map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!filters.amenities[opt.key]}
                onChange={() => toggleAmenity(opt.key)}
                className="w-4 h-4 rounded accent-sky-600"
              />
              <span className="text-sm text-slate-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Quick toggles */}
      <Section title="เงื่อนไขเพิ่มเติม">
        <div className="space-y-2">
          {[
            { key: 'wifi' as const, label: 'มี WiFi' },
            { key: 'nearbyPublicTransport' as const, label: 'ใกล้ขนส่งสาธารณะ' },
            { key: 'parkingCar' as const, label: 'มีที่จอดรถยนต์' },
            { key: 'parkingMotorcycle' as const, label: 'มีที่จอดมอเตอร์ไซค์' },
            { key: 'petsAllowed' as const, label: 'เลี้ยงสัตว์ได้' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters[key] === true}
                onChange={(e) => update({ [key]: e.target.checked ? true : null })}
                className="w-4 h-4 rounded accent-sky-600"
              />
              <span className="text-sm text-slate-700">{label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Reset */}
      <div className="pt-2">
        <button
          onClick={resetFilters}
          className="w-full text-sm text-slate-500 hover:text-red-500 py-2 transition-colors"
        >
          รีเซ็ตตัวกรองทั้งหมด
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden flex items-center justify-between mb-3">
        <span className="text-sm text-slate-600">พบ <strong>{totalResults}</strong> หอพัก</span>
        <button
          onClick={() => setShowMobile(!showMobile)}
          className="flex items-center gap-2 btn-secondary text-sm"
        >
          <SlidersHorizontal className="w-4 h-4" />
          ตัวกรอง
        </button>
      </div>

      {/* Mobile drawer */}
      {showMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobile(false)} />
          <div className="relative ml-auto w-80 max-w-full bg-white h-full overflow-y-auto p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">ตัวกรอง</h2>
              <button onClick={() => setShowMobile(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="card p-4 sticky top-[72px] max-h-[calc(100vh-88px)] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">ตัวกรอง</h2>
            <span className="text-xs text-slate-500">พบ {totalResults} หอพัก</span>
          </div>
          {content}
        </div>
      </aside>
    </>
  )
}
