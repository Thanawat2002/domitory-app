'use client'
import { useState } from 'react'
import { Calculator, ChevronDown, ChevronUp, Info } from 'lucide-react'
import { cn, formatBaht } from '@/lib/utils'

interface TrueCostSettings {
  transportCostPerMonth: number
  includeCarParking: boolean
  includeMotoParking: boolean
  avgElectricUnits: number
  avgWaterUnits: number
}

interface TrueCostPanelProps {
  settings: TrueCostSettings
  onChange: (settings: TrueCostSettings) => void
}

export default function TrueCostPanel({ settings, onChange }: TrueCostPanelProps) {
  const [expanded, setExpanded] = useState(false)

  const update = (patch: Partial<TrueCostSettings>) => onChange({ ...settings, ...patch })

  return (
    <div className="card">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4"
      >
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-amber-600" />
          <span className="font-semibold text-slate-900 text-sm">ตั้งค่าต้นทุนจริง (True Cost)</span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100">
          <div className="flex items-start gap-2 bg-amber-50 rounded-lg p-3 mt-3">
            <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">
              True Cost = ค่าเช่า + ค่าน้ำ + ค่าไฟ + ค่าอินเตอร์เน็ต + ค่าจอดรถ + ค่าเดินทาง/เดือน
            </p>
          </div>

          {/* Transport cost */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              ค่าเดินทาง/เดือน (บาท)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={5000}
                step={100}
                value={settings.transportCostPerMonth}
                onChange={(e) => update({ transportCostPerMonth: Number(e.target.value) })}
                className="flex-1 accent-amber-500"
              />
              <input
                type="number"
                min={0}
                step={100}
                value={settings.transportCostPerMonth}
                onChange={(e) => update({ transportCostPerMonth: Number(e.target.value) })}
                className="w-24 text-sm border border-slate-200 rounded-lg px-2 py-1.5 text-center focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">{formatBaht(settings.transportCostPerMonth)}/เดือน</p>
          </div>

          {/* Electric units */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              ประมาณการใช้ไฟฟ้า (ยูนิต/เดือน)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={50}
                max={500}
                step={10}
                value={settings.avgElectricUnits}
                onChange={(e) => update({ avgElectricUnits: Number(e.target.value) })}
                className="flex-1 accent-amber-500"
              />
              <span className="text-sm font-medium text-slate-700 w-20 text-center">
                {settings.avgElectricUnits} ยูนิต
              </span>
            </div>
          </div>

          {/* Water units */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              ประมาณการใช้น้ำ (ยูนิต/เดือน)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={50}
                step={1}
                value={settings.avgWaterUnits}
                onChange={(e) => update({ avgWaterUnits: Number(e.target.value) })}
                className="flex-1 accent-amber-500"
              />
              <span className="text-sm font-medium text-slate-700 w-20 text-center">
                {settings.avgWaterUnits} ยูนิต
              </span>
            </div>
          </div>

          {/* Parking options */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeCarParking}
                onChange={(e) => update({ includeCarParking: e.target.checked })}
                className="w-4 h-4 rounded accent-amber-500"
              />
              <span className="text-sm text-slate-700">รวมค่าจอดรถยนต์</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeMotoParking}
                onChange={(e) => update({ includeMotoParking: e.target.checked })}
                className="w-4 h-4 rounded accent-amber-500"
              />
              <span className="text-sm text-slate-700">รวมค่าจอดมอเตอร์ไซค์</span>
            </label>
          </div>
        </div>
      )}
    </div>
  )
}

export type { TrueCostSettings }
