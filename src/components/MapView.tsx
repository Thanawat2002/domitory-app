'use client'
import { useEffect, useRef, useState } from 'react'
import { Dormitory, ReferenceLocation } from '@/types/dormitory'
import { formatBaht, getRoomTypeLabel } from '@/lib/utils'

// We load Leaflet dynamically to avoid SSR issues
interface MapViewProps {
  dorms: Dormitory[]
  referenceLocations: ReferenceLocation[]
  onDormClick?: (id: string) => void
  compareIds: string[]
  distancesKm?: Record<string, number>
}

export default function MapView({ dorms, referenceLocations, onDormClick, compareIds, distancesKm = {} }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<unknown>(null)
  const markersRef = useRef<unknown[]>([])
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Dynamically import Leaflet (client-side only)
    const initMap = async () => {
      const L = (await import('leaflet')).default

      if (!mapRef.current || leafletMapRef.current) return

      // Fix default icon issue with Next.js
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      // Default center: Bangkok
      const map = L.map(mapRef.current, {
        center: [13.7563, 100.5018],
        zoom: 11,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      leafletMapRef.current = map
      setIsReady(true)
    }

    initMap()

    return () => {
      if (leafletMapRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(leafletMapRef.current as any).remove()
        leafletMapRef.current = null
      }
    }
  }, [])

  // Update markers when dorms/refs change
  useEffect(() => {
    if (!isReady || !leafletMapRef.current) return

    const updateMarkers = async () => {
      const L = (await import('leaflet')).default
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const map = leafletMapRef.current as any

      // Clear existing markers
      markersRef.current.forEach((m: unknown) => (m as { remove: () => void }).remove())
      markersRef.current = []

      // Dorm markers
      dorms.forEach((dorm) => {
        const isComparing = compareIds.includes(dorm.id)
        const distKm = distancesKm[dorm.id]
        const distLabel = distKm !== undefined
          ? (distKm < 1 ? `${Math.round(distKm * 1000)} ม.` : `${distKm.toFixed(1)} กม.`)
          : null

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            background: ${isComparing ? '#0284c7' : '#1e293b'};
            color: white;
            padding: 5px 10px;
            border-radius: 10px;
            font-size: 11px;
            font-weight: 600;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(0,0,0,0.35);
            border: 2px solid ${isComparing ? '#7dd3fc' : 'white'};
            font-family: 'Noto Sans Thai', sans-serif;
            cursor: pointer;
            transform: translateX(-50%);
            display: inline-block;
            line-height: 1.4;
          ">
            <div style="font-size:11px;font-weight:700;max-width:120px;overflow:hidden;text-overflow:ellipsis;">${dorm.name}</div>
            <div style="display:flex;gap:6px;margin-top:1px;opacity:0.9;">
              <span>฿${dorm.rentPerMonth.toLocaleString('th-TH')}</span>
              ${distLabel ? `<span style="border-left:1px solid rgba(255,255,255,0.4);padding-left:6px;">📍 ${distLabel}</span>` : ''}
            </div>
          </div>`,
          iconAnchor: [0, 0],
        })

        const marker = L.marker([dorm.lat, dorm.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:'Noto Sans Thai',sans-serif; min-width:180px;">
              <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${dorm.name}</div>
              <div style="font-size:11px;color:#64748b;margin-bottom:6px;">${dorm.district}</div>
              <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;">
                <span>ค่าเช่า</span>
                <strong>${formatBaht(dorm.rentPerMonth)}/เดือน</strong>
              </div>
              ${distLabel ? `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-top:3px;">
                <span>ระยะทาง</span>
                <strong>${distLabel}</strong>
              </div>` : ''}
              <div style="font-size:11px;margin-top:4px;color:#6b7280;">${getRoomTypeLabel(dorm.roomType)} ${dorm.roomSizeSqm ? `· ${dorm.roomSizeSqm} ตร.ม.` : ''}</div>
              ${dorm.availableRooms !== undefined ? `<div style="margin-top:4px;font-size:11px;color:${dorm.availableRooms === 0 ? '#ef4444' : '#22c55e'}">
                ${dorm.availableRooms === 0 ? 'เต็มแล้ว' : `ว่าง ${dorm.availableRooms} ห้อง`}
              </div>` : ''}
            </div>
          `, { maxWidth: 240 })

        if (onDormClick) {
          marker.on('click', () => onDormClick(dorm.id))
        }
        markersRef.current.push(marker)
      })

      // Reference location markers
      referenceLocations.forEach((ref) => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="
            background: #f59e0b;
            color: white;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 700;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            border: 2px solid #fef3c7;
            font-family: 'Noto Sans Thai', sans-serif;
            transform: translateX(-50%);
            display: inline-block;
          ">📍 ${ref.label}</div>`,
          iconAnchor: [0, 0],
        })

        const marker = L.marker([ref.lat, ref.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:'Noto Sans Thai',sans-serif;">
              <strong>${ref.label}</strong><br/>
              <span style="font-size:11px;color:#64748b;">${ref.address.split(',').slice(0, 2).join(',')}</span>
            </div>
          `)
        markersRef.current.push(marker)
      })

      // Auto-fit bounds if there are markers
      const allPoints = [
        ...dorms.map((d) => [d.lat, d.lng] as [number, number]),
        ...referenceLocations.map((r) => [r.lat, r.lng] as [number, number]),
      ]
      if (allPoints.length > 0) {
        const bounds = L.latLngBounds(allPoints)
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
      }
    }

    updateMarkers()
  }, [isReady, dorms, referenceLocations, compareIds, onDormClick, distancesKm])

  return (
    <div className="relative w-full h-full min-h-[500px]">
      <div ref={mapRef} className="w-full h-full rounded-xl overflow-hidden" />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 rounded-xl">
          <div className="text-center text-slate-500">
            <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm">กำลังโหลดแผนที่...</p>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-md p-2 text-xs space-y-1.5 z-[1000]">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-slate-800 border-2 border-white shadow" />
          <span className="text-slate-600">หอพัก</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-sky-600 border-2 border-sky-200 shadow" />
          <span className="text-slate-600">หอพักที่เลือก</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-amber-500 border-2 border-amber-100 shadow" />
          <span className="text-slate-600">ที่อ้างอิง</span>
        </div>
      </div>
    </div>
  )
}
