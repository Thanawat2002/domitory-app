'use client'
import { X, Check, Minus, Trophy } from 'lucide-react'
import { Dormitory, TrueCostBreakdown } from '@/types/dormitory'
import {
  cn, formatBaht, getRoomTypeLabel,
  getWaterBillingLabel, getElectricBillingLabel,
} from '@/lib/utils'

interface CompareTableProps {
  dorms: Dormitory[]
  trueCosts: TrueCostBreakdown[]
  distancesKm: Record<string, number>
  onRemove: (id: string) => void
}

function BoolCell({ value }: { value: boolean }) {
  return value ? (
    <span className="text-emerald-600"><Check className="w-4 h-4 inline" /></span>
  ) : (
    <span className="text-slate-300"><Minus className="w-4 h-4 inline" /></span>
  )
}

function findBest<T>(
  values: T[],
  compareFn: (a: T, b: T) => number,
): number {
  let bestIdx = 0
  for (let i = 1; i < values.length; i++) {
    if (compareFn(values[i], values[bestIdx]) < 0) bestIdx = i
  }
  return bestIdx
}

export default function CompareTable({ dorms, trueCosts, distancesKm, onRemove }: CompareTableProps) {
  if (dorms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <div className="text-6xl mb-4">⚖️</div>
        <h2 className="text-xl font-semibold text-slate-600 mb-2">ยังไม่มีหอพักในรายการเปรียบเทียบ</h2>
        <p className="text-sm">กดปุ่ม "เปรียบเทียบ" บนการ์ดหอพักเพื่อเพิ่มเข้ามา (สูงสุด 5 หอพัก)</p>
      </div>
    )
  }

  const trueCostValues = dorms.map((d) => trueCosts.find((t) => t.dormId === d.id)?.total ?? d.rentPerMonth)
  const rentValues = dorms.map((d) => d.rentPerMonth)
  const distValues = dorms.map((d) => distancesKm[d.id] ?? Infinity)

  const bestTrueCostIdx = findBest(trueCostValues, (a, b) => a - b)
  const bestRentIdx = findBest(rentValues, (a, b) => a - b)
  const bestDistIdx = distancesKm && Object.keys(distancesKm).length > 0
    ? findBest(distValues, (a, b) => a - b)
    : -1

  const rows: {
    label: string
    render: (dorm: Dormitory, idx: number) => React.ReactNode
    bestIdx?: number
    highlight?: boolean
  }[] = [
    {
      label: 'ค่าเช่า/เดือน',
      render: (d) => (
        <span className="font-semibold text-slate-900">{formatBaht(d.rentPerMonth)}</span>
      ),
      bestIdx: bestRentIdx,
      highlight: true,
    },
    {
      label: 'True Cost/เดือน',
      render: (d, i) => (
        <span className="font-bold text-amber-600">{formatBaht(trueCostValues[i])}</span>
      ),
      bestIdx: bestTrueCostIdx,
      highlight: true,
    },
    {
      label: 'ระยะทาง (จากที่อ้างอิง)',
      render: (d) => distancesKm[d.id]
        ? <span>{distancesKm[d.id].toFixed(1)} กม.</span>
        : <span className="text-slate-400">—</span>,
      bestIdx: bestDistIdx >= 0 ? bestDistIdx : undefined,
    },
    { label: 'ประเภทห้อง', render: (d) => getRoomTypeLabel(d.roomType) },
    { label: 'ขนาดห้อง', render: (d) => d.roomSizeSqm ? `${d.roomSizeSqm} ตร.ม.` : '—' },
    { label: 'ค่าน้ำ', render: (d) => getWaterBillingLabel(d) },
    { label: 'ค่าไฟ', render: (d) => getElectricBillingLabel(d) },
    {
      label: 'อินเตอร์เน็ต',
      render: (d) => d.internetFee === null ? (
        <span className="text-emerald-600 font-medium">ฟรี</span>
      ) : (
        formatBaht(d.internetFee) + '/เดือน'
      ),
    },
    {
      label: 'ที่จอดรถยนต์',
      render: (d) => !d.parkingCar.available ? '✗ ไม่มี' :
        d.parkingCar.type === 'free' ? '✓ ฟรี' :
        `${formatBaht(d.parkingCar.feePerMonth ?? 0)}/เดือน`,
    },
    {
      label: 'ที่จอดมอเตอร์ไซค์',
      render: (d) => !d.parkingMotorcycle.available ? '✗ ไม่มี' :
        d.parkingMotorcycle.type === 'free' ? '✓ ฟรี' :
        `${formatBaht(d.parkingMotorcycle.feePerMonth ?? 0)}/เดือน`,
    },
    { label: 'แอร์', render: (d) => <BoolCell value={d.amenities.airConditioner} /> },
    { label: 'เฟอร์นิเจอร์ครบ', render: (d) => <BoolCell value={d.amenities.furniture} /> },
    { label: 'ตู้เย็น', render: (d) => <BoolCell value={d.amenities.refrigerator} /> },
    { label: 'ไมโครเวฟ', render: (d) => <BoolCell value={d.amenities.microwave} /> },
    { label: 'ห้องน้ำในห้อง', render: (d) => <BoolCell value={d.amenities.privateBathroom} /> },
    { label: 'เครื่องทำน้ำอุ่น', render: (d) => <BoolCell value={d.amenities.waterHeater} /> },
    { label: 'ทีวี', render: (d) => <BoolCell value={d.amenities.tv} /> },
    {
      label: 'WiFi',
      render: (d) => d.wifi ? (
        <span className="text-emerald-600">✓ {d.wifiSpeedMbps ? `${d.wifiSpeedMbps} Mbps` : 'มี'}</span>
      ) : (
        <span className="text-slate-400">✗ ไม่มี</span>
      ),
    },
    { label: 'รปภ. 24 ชม.', render: (d) => <BoolCell value={d.security.guard24h} /> },
    { label: 'กล้อง CCTV', render: (d) => <BoolCell value={d.security.cctv} /> },
    { label: 'คีย์การ์ด/ล็อคดิจิทัล', render: (d) => <BoolCell value={d.security.keycard || d.security.fingerprint} /> },
    {
      label: 'ซักผ้า',
      render: (d) => d.laundry === 'in_room' ? 'เครื่องในห้อง' : d.laundry === 'shared' ? 'ซักรวม' : 'ไม่มี',
    },
    { label: 'เลี้ยงสัตว์', render: (d) => <BoolCell value={d.petsAllowed} /> },
    { label: 'ใกล้ขนส่งสาธารณะ', render: (d) => <BoolCell value={d.nearbyPublicTransport} /> },
    { label: 'ร้านสะดวกซื้อใกล้เคียง', render: (d) => <BoolCell value={d.nearbyConvenience} /> },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-200">
            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-500 w-40 bg-slate-50">
              หัวข้อ
            </th>
            {dorms.map((dorm, idx) => (
              <th key={dorm.id} className="py-3 px-4 text-left min-w-[200px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-900 text-sm leading-tight">{dorm.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{dorm.district}</div>
                    {idx === bestTrueCostIdx && dorms.length > 1 && (
                      <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1">
                        <Trophy className="w-3 h-3" /> True Cost ต่ำสุด
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onRemove(dorm.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors mt-0.5 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr
              key={row.label}
              className={cn(
                'border-b border-slate-100 hover:bg-slate-50/50 transition-colors',
                row.highlight && 'bg-amber-50/30',
              )}
            >
              <td className="py-2.5 px-4 text-xs font-medium text-slate-500 bg-slate-50/50">
                {row.label}
              </td>
              {dorms.map((dorm, dormIdx) => (
                <td
                  key={dorm.id}
                  className={cn(
                    'py-2.5 px-4 text-sm text-slate-700',
                    row.bestIdx === dormIdx && dorms.length > 1 && 'font-semibold text-emerald-700 bg-emerald-50/40',
                  )}
                >
                  {row.render(dorm, dormIdx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
