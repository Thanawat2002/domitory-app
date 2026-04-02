'use client'
import { useState } from 'react'
import {
  MapPin, Phone, Wifi, WifiOff, Car, PawPrint,
  GitCompare, Check, ChevronRight, Pencil, Trash2
} from 'lucide-react'
import { Dormitory, TrueCostBreakdown } from '@/types/dormitory'
import {
  cn, formatBaht, formatDistance, formatDuration,
  getRoomTypeLabel, getWaterBillingLabel, getElectricBillingLabel,
  roomTypeColor,
} from '@/lib/utils'

interface DormitoryCardProps {
  dorm: Dormitory
  trueCost?: TrueCostBreakdown
  distanceKm?: number
  durationMinutes?: number
  isComparing: boolean
  onToggleCompare: (id: string) => void
  onEdit?: (dorm: Dormitory) => void
  onDelete?: (id: string) => void
  canAddCompare: boolean
}

export default function DormitoryCard({
  dorm,
  trueCost,
  distanceKm,
  durationMinutes,
  isComparing,
  onToggleCompare,
  canAddCompare,
  onEdit,
  onDelete,
}: DormitoryCardProps) {
  const [imgError, setImgError] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const amenityIcons = [
    { show: dorm.amenities.airConditioner, label: 'แอร์', icon: '❄️' },
    { show: dorm.amenities.furniture, label: 'เฟอร์ครบ', icon: '🛏️' },
    { show: dorm.amenities.refrigerator, label: 'ตู้เย็น', icon: '🧊' },
    { show: dorm.amenities.microwave, label: 'ไมโครเวฟ', icon: '📡' },
    { show: dorm.amenities.privateBathroom, label: 'ห้องน้ำใน', icon: '🚿' },
    { show: dorm.amenities.waterHeater, label: 'น้ำอุ่น', icon: '♨️' },
    { show: dorm.amenities.tv, label: 'ทีวี', icon: '📺' },
  ].filter((a) => a.show)

  return (
    <div className={cn(
      'card overflow-hidden transition-all duration-200 hover:shadow-md',
      isComparing && 'ring-2 ring-sky-500',
    )}>
      {/* Image */}
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        {!imgError ? (
          <img
            src={dorm.images[0]}
            alt={dorm.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <MapPin className="w-12 h-12" />
          </div>
        )}

        {/* Room type badge */}
        <span className={cn('badge absolute top-2 left-2 shadow-sm', roomTypeColor(dorm.roomType))}>
          {getRoomTypeLabel(dorm.roomType)}
          {dorm.roomSizeSqm && ` · ${dorm.roomSizeSqm} ตร.ม.`}
        </span>

        {/* Available rooms */}
        {dorm.availableRooms !== undefined && (
          <span className={cn(
            'badge absolute top-2 right-2 shadow-sm',
            dorm.availableRooms === 0
              ? 'bg-red-100 text-red-700'
              : dorm.availableRooms <= 2
              ? 'bg-orange-100 text-orange-700'
              : 'bg-green-100 text-green-700',
          )}>
            {dorm.availableRooms === 0 ? 'เต็มแล้ว' : `ว่าง ${dorm.availableRooms} ห้อง`}
          </span>
        )}
      </div>

      <div className="p-4">
        {/* Title & Address */}
        <div className="mb-3">
          <h3 className="font-semibold text-slate-900 text-base leading-tight mb-1">{dorm.name}</h3>
          <div className="flex items-start gap-1 text-xs text-slate-500">
            <MapPin className="w-3 h-3 mt-0.5 shrink-0 text-slate-400" />
            <span className="line-clamp-1">{dorm.address}</span>
          </div>
          {dorm.publicTransportDetails && (
            <div className="text-xs text-sky-600 mt-1">🚇 {dorm.publicTransportDetails}</div>
          )}
        </div>

        {/* Rent + True Cost */}
        <div className="flex items-end justify-between mb-3">
          <div>
            <div className="text-2xl font-bold text-slate-900">{formatBaht(dorm.rentPerMonth)}</div>
            <div className="text-xs text-slate-500">ค่าเช่า/เดือน</div>
          </div>
          {trueCost && (
            <div className="text-right">
              <div className="text-lg font-bold text-amber-600">{formatBaht(trueCost.total)}</div>
              <div className="text-xs text-slate-500">True Cost/เดือน</div>
            </div>
          )}
        </div>

        {/* Distance */}
        {distanceKm !== undefined && (
          <div className="flex items-center gap-2 bg-sky-50 rounded-lg px-3 py-2 mb-3 text-xs">
            <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span className="text-sky-700 font-medium">{formatDistance(distanceKm)}</span>
            {durationMinutes !== undefined && (
              <span className="text-sky-500">· {formatDuration(durationMinutes)}</span>
            )}
          </div>
        )}

        {/* Quick amenities */}
        {amenityIcons.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {amenityIcons.map((a) => (
              <span key={a.label} className="text-xs bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5">
                {a.icon} {a.label}
              </span>
            ))}
          </div>
        )}

        {/* Key info row */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
          {dorm.wifi ? (
            <span className="flex items-center gap-1 text-emerald-600">
              <Wifi className="w-3.5 h-3.5" /> WiFi{dorm.wifiSpeedMbps ? ` ${dorm.wifiSpeedMbps}M` : ''}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-slate-400">
              <WifiOff className="w-3.5 h-3.5" /> ไม่มี WiFi
            </span>
          )}
          {dorm.parkingCar.available && (
            <span className="flex items-center gap-1 text-slate-600">
              <Car className="w-3.5 h-3.5" />
              {dorm.parkingCar.type === 'free' ? 'จอดรถฟรี' : formatBaht(dorm.parkingCar.feePerMonth ?? 0) + '/ด.'}
            </span>
          )}
          {dorm.petsAllowed && (
            <span className="flex items-center gap-1 text-emerald-600">
              <PawPrint className="w-3.5 h-3.5" /> เลี้ยงสัตว์ได้
            </span>
          )}
        </div>

        {/* Expandable details */}
        {showDetails && (
          <div className="border-t border-slate-100 pt-3 mb-3 space-y-2 text-xs text-slate-600">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <div>
                <span className="text-slate-400">ค่าน้ำ:</span>{' '}
                <span>{getWaterBillingLabel(dorm)}</span>
              </div>
              <div>
                <span className="text-slate-400">ค่าไฟ:</span>{' '}
                <span>{getElectricBillingLabel(dorm)}</span>
              </div>
              <div>
                <span className="text-slate-400">อินเตอร์เน็ต:</span>{' '}
                <span>{dorm.internetFee === null ? 'ฟรี' : formatBaht(dorm.internetFee) + '/เดือน'}</span>
              </div>
              <div>
                <span className="text-slate-400">ซักผ้า:</span>{' '}
                <span>
                  {dorm.laundry === 'in_room' ? 'เครื่องในห้อง' : dorm.laundry === 'shared' ? 'ซักรวม' : 'ไม่มี'}
                </span>
              </div>
            </div>

            {/* Security */}
            <div>
              <div className="text-slate-400 mb-1">ความปลอดภัย:</div>
              <div className="flex flex-wrap gap-1">
                {dorm.security.guard24h && <span className="badge bg-slate-100 text-slate-600">รปภ. 24 ชม.</span>}
                {dorm.security.cctv && <span className="badge bg-slate-100 text-slate-600">กล้อง CCTV</span>}
                {dorm.security.keycard && <span className="badge bg-slate-100 text-slate-600">คีย์การ์ด</span>}
                {dorm.security.fingerprint && <span className="badge bg-slate-100 text-slate-600">ลายนิ้วมือ</span>}
                {!dorm.security.guard24h && !dorm.security.cctv && !dorm.security.keycard && !dorm.security.fingerprint && (
                  <span className="text-slate-400">ไม่มีระบุ</span>
                )}
              </div>
            </div>

            {/* True Cost Breakdown */}
            {trueCost && (
              <div className="bg-amber-50 rounded-lg p-3 mt-2">
                <div className="font-medium text-amber-800 mb-2">True Cost Breakdown</div>
                <div className="space-y-1">
                  {[
                    { label: 'ค่าเช่า', value: trueCost.rent },
                    { label: 'ค่าน้ำ (ประมาณ)', value: trueCost.waterEstimate },
                    { label: 'ค่าไฟ (ประมาณ)', value: trueCost.electricEstimate },
                    { label: 'อินเตอร์เน็ต', value: trueCost.internet },
                    { label: 'จอดรถยนต์', value: trueCost.parkingCar },
                    { label: 'จอดมอเตอร์ไซค์', value: trueCost.parkingMotorcycle },
                    { label: 'ค่าเดินทาง', value: trueCost.transportCost },
                  ]
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <div key={item.label} className="flex justify-between text-amber-700">
                        <span>{item.label}</span>
                        <span className="font-medium">{formatBaht(item.value)}</span>
                      </div>
                    ))}
                  <div className="border-t border-amber-200 pt-1 mt-1 flex justify-between font-bold text-amber-900">
                    <span>รวมทั้งหมด</span>
                    <span>{formatBaht(trueCost.total)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Contact */}
            {(dorm.phone || dorm.lineId || dorm.website) && (
              <div className="pt-1 space-y-1">
                {dorm.phone && (
                  <a href={`tel:${dorm.phone}`} className="flex items-center gap-1.5 text-sky-600 hover:underline">
                    <Phone className="w-3 h-3" /> {dorm.phone}
                  </a>
                )}
                {dorm.lineId && (
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    LINE: {dorm.lineId}
                  </span>
                )}
                {dorm.website && (
                  <a
                    href={dorm.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sky-600 hover:underline"
                  >
                    เว็บไซต์ <ChevronRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          {/* Row 1: details + compare */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex-1 btn-secondary text-xs py-2"
            >
              {showDetails ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
            </button>
            <button
              onClick={() => onToggleCompare(dorm.id)}
              disabled={!isComparing && !canAddCompare}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                isComparing
                  ? 'bg-sky-600 text-white hover:bg-sky-700'
                  : canAddCompare
                  ? 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-700 border border-slate-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed',
              )}
            >
              {isComparing ? (
                <><Check className="w-3.5 h-3.5" /> เลือกแล้ว</>
              ) : (
                <><GitCompare className="w-3.5 h-3.5" /> เปรียบเทียบ</>
              )}
            </button>
          </div>
          {/* Row 2: edit + delete */}
          {(onEdit || onDelete) && (
            <div className="flex gap-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(dorm)}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-sky-600 hover:border-sky-300 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" /> แก้ไข
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(dorm.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> ลบ
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
