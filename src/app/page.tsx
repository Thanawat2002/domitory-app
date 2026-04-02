'use client'
import { useState, useMemo, useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Plus, Building2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import FilterSidebar from '@/components/FilterSidebar'
import ReferenceLocationPanel from '@/components/ReferenceLocationPanel'
import TrueCostPanel, { TrueCostSettings } from '@/components/TrueCostPanel'
import DormitoryCard from '@/components/DormitoryCard'
import CompareTable from '@/components/CompareTable'
import DormitoryForm from '@/components/DormitoryForm'
import { useDormitories } from '@/hooks/useDormitories'
import { FilterState, ReferenceLocation, TrueCostBreakdown, Dormitory } from '@/types/dormitory'
import { calculateTrueCost, haversineDistanceKm } from '@/lib/utils'
import { getRouteDistance } from '@/lib/nominatim'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const defaultFilters: FilterState = {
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
}

const defaultTrueCostSettings: TrueCostSettings = {
  transportCostPerMonth: 1500,
  includeCarParking: false,
  includeMotoParking: true,
  avgElectricUnits: 100,
  avgWaterUnits: 10,
}

export default function HomePage() {
  const { dormitories, loaded, error, addDormitory, updateDormitory, deleteDormitory } = useDormitories()

  const [activeView, setActiveView] = useState<'list' | 'map' | 'compare'>('list')
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [referenceLocations, setReferenceLocations] = useState<ReferenceLocation[]>([])
  const [trueCostSettings, setTrueCostSettings] = useState<TrueCostSettings>(defaultTrueCostSettings)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [distances, setDistances] = useState<Record<string, number>>({})
  const [durations, setDurations] = useState<Record<string, number>>({})

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [editingDorm, setEditingDorm] = useState<Dormitory | undefined>()

  // Fetch OSRM distances when reference location or dormitories change
  useEffect(() => {
    if (referenceLocations.length === 0 || dormitories.length === 0) {
      setDistances({})
      setDurations({})
      return
    }

    const ref = referenceLocations[0]
    const fetchDistances = async () => {
      const newDistances: Record<string, number> = {}
      const newDurations: Record<string, number> = {}

      await Promise.allSettled(
        dormitories.map(async (dorm) => {
          if (dorm.lat === 0 && dorm.lng === 0) return
          try {
            const result = await getRouteDistance(ref.lat, ref.lng, dorm.lat, dorm.lng)
            newDistances[dorm.id] = result.distanceMeters / 1000
            newDurations[dorm.id] = result.durationSeconds / 60
          } catch {
            newDistances[dorm.id] = haversineDistanceKm(ref.lat, ref.lng, dorm.lat, dorm.lng)
            newDurations[dorm.id] = (newDistances[dorm.id] / 40) * 60
          }
        }),
      )
      setDistances(newDistances)
      setDurations(newDurations)
    }

    fetchDistances()
  }, [referenceLocations, dormitories])

  // True costs
  const trueCosts = useMemo<TrueCostBreakdown[]>(() => {
    return dormitories.map((dorm) => {
      const adjusted = { ...dorm }
      if (dorm.water.type === 'per_unit') {
        adjusted.water = {
          ...dorm.water,
          estimatedMonthly: trueCostSettings.avgWaterUnits * (dorm.water.perUnitRate ?? 18),
        }
      }
      if (dorm.electric.type === 'per_unit') {
        adjusted.electric = {
          ...dorm.electric,
          estimatedMonthly: trueCostSettings.avgElectricUnits * (dorm.electric.perUnitRate ?? 7),
        }
      }
      return calculateTrueCost(
        adjusted,
        trueCostSettings.transportCostPerMonth,
        trueCostSettings.includeCarParking,
        trueCostSettings.includeMotoParking,
      )
    })
  }, [dormitories, trueCostSettings])

  // Filter
  const filteredDorms = useMemo(() => {
    return dormitories.filter((dorm) => {
      const { search, priceMin, priceMax, roomTypes, maxDistanceKm, amenities,
        wifi, petsAllowed, nearbyPublicTransport, parkingCar, parkingMotorcycle } = filters

      if (search) {
        const q = search.toLowerCase()
        if (!dorm.name.toLowerCase().includes(q) &&
          !dorm.district.toLowerCase().includes(q) &&
          !dorm.address.toLowerCase().includes(q)) return false
      }
      if (dorm.rentPerMonth < priceMin || dorm.rentPerMonth > priceMax) return false
      if (roomTypes.length > 0 && !roomTypes.includes(dorm.roomType)) return false

      if (referenceLocations.length > 0 && distances[dorm.id] !== undefined) {
        if (distances[dorm.id] > maxDistanceKm) return false
      }

      for (const [key, val] of Object.entries(amenities)) {
        if (val === true && !dorm.amenities[key as keyof typeof dorm.amenities]) return false
      }

      if (wifi === true && !dorm.wifi) return false
      if (petsAllowed === true && !dorm.petsAllowed) return false
      if (nearbyPublicTransport === true && !dorm.nearbyPublicTransport) return false
      if (parkingCar === true && !dorm.parkingCar.available) return false
      if (parkingMotorcycle === true && !dorm.parkingMotorcycle.available) return false

      return true
    })
  }, [dormitories, filters, distances, referenceLocations.length])

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id)
      if (prev.length >= 5) return prev
      return [...prev, id]
    })
  }, [])

  const compareDorms = useMemo(
    () => dormitories.filter((d) => compareIds.includes(d.id)),
    [dormitories, compareIds],
  )
  const compareTrueCosts = useMemo(
    () => trueCosts.filter((t) => compareIds.includes(t.dormId)),
    [trueCosts, compareIds],
  )

  const openAdd = () => { setEditingDorm(undefined); setShowForm(true) }
  const openEdit = (dorm: Dormitory) => { setEditingDorm(dorm); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditingDorm(undefined) }

  const handleFormSubmit = (data: Omit<Dormitory, 'id' | 'lastUpdated'>) => {
    if (editingDorm) {
      updateDormitory(editingDorm.id, data)
    } else {
      addDormitory(data)
    }
    closeForm()
  }

  const handleDelete = (id: string) => {
    if (confirm('ลบหอพักนี้ออกจากรายการ?')) {
      deleteDormitory(id)
      setCompareIds((prev) => prev.filter((i) => i !== id))
    }
  }

  const sortedDorms = useMemo(() => {
    return [...filteredDorms].sort((a, b) => {
      if (distances[a.id] !== undefined && distances[b.id] !== undefined) {
        return distances[a.id] - distances[b.id]
      }
      return a.rentPerMonth - b.rentPerMonth
    })
  }, [filteredDorms, distances])

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full" />
          <div className="text-sm">กำลังโหลดข้อมูลจาก Supabase...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-semibold text-slate-800 mb-2">เชื่อมต่อ Supabase ไม่ได้</h2>
          <p className="text-sm text-slate-500 mb-4">{error}</p>
          <p className="text-xs text-slate-400">ตรวจสอบ NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeView={activeView}
        onViewChange={setActiveView}
        compareCount={compareIds.length}
      />

      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 py-4">

        {/* Reference + True Cost panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <ReferenceLocationPanel locations={referenceLocations} onChange={setReferenceLocations} />
          <TrueCostPanel settings={trueCostSettings} onChange={setTrueCostSettings} />
        </div>

        {/* Compare view */}
        {activeView === 'compare' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">
                เปรียบเทียบหอพัก ({compareIds.length}/5)
              </h2>
              {compareIds.length > 0 && (
                <button onClick={() => setCompareIds([])} className="text-xs text-slate-500 hover:text-red-500">
                  ล้างทั้งหมด
                </button>
              )}
            </div>
            <CompareTable
              dorms={compareDorms}
              trueCosts={compareTrueCosts}
              distancesKm={distances}
              onRemove={toggleCompare}
            />
          </div>
        )}

        {/* Map view */}
        {activeView === 'map' && (
          <div className="h-[calc(100vh-260px)] min-h-[500px]">
            {dormitories.length === 0 ? (
              <EmptyState onAdd={openAdd} />
            ) : (
              <MapView
                dorms={filteredDorms}
                referenceLocations={referenceLocations}
                compareIds={compareIds}
                onDormClick={toggleCompare}
                distancesKm={distances}
              />
            )}
          </div>
        )}

        {/* List view */}
        {activeView === 'list' && (
          <div className="flex gap-4">
            {dormitories.length > 0 && (
              <FilterSidebar
                filters={filters}
                onChange={setFilters}
                totalResults={filteredDorms.length}
              />
            )}

            <div className="flex-1 min-w-0">
              {/* Top bar */}
              <div className="flex items-center justify-between mb-3 gap-2">
                <p className="text-sm text-slate-600">
                  {dormitories.length > 0 ? (
                    <>
                      พบ <strong>{filteredDorms.length}</strong> จาก {dormitories.length} หอพัก
                      {referenceLocations.length > 0 && (
                        <span className="text-slate-400"> · เรียงตามระยะทาง</span>
                      )}
                    </>
                  ) : null}
                </p>
                <div className="flex gap-2 shrink-0">
                  {compareIds.length > 0 && (
                    <button onClick={() => setActiveView('compare')} className="btn-primary text-xs py-1.5">
                      ดูการเปรียบเทียบ ({compareIds.length})
                    </button>
                  )}
                  <button onClick={openAdd} className="btn-primary text-sm flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    เพิ่มหอพัก
                  </button>
                </div>
              </div>

              {dormitories.length === 0 ? (
                <EmptyState onAdd={openAdd} />
              ) : filteredDorms.length === 0 ? (
                <div className="card p-12 text-center text-slate-400">
                  <div className="text-5xl mb-4">🔍</div>
                  <h3 className="text-lg font-semibold text-slate-600 mb-2">ไม่พบหอพักที่ตรงกัน</h3>
                  <p className="text-sm">ลองปรับเงื่อนไขการค้นหาใหม่</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {sortedDorms.map((dorm) => (
                    <DormitoryCard
                      key={dorm.id}
                      dorm={dorm}
                      trueCost={trueCosts.find((t) => t.dormId === dorm.id)}
                      distanceKm={distances[dorm.id]}
                      durationMinutes={durations[dorm.id]}
                      isComparing={compareIds.includes(dorm.id)}
                      onToggleCompare={toggleCompare}
                      canAddCompare={compareIds.length < 5}
                      onEdit={openEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8 py-4 text-center text-xs text-slate-400">
        หอพักเปรียบเทียบ · บันทึกข้อมูลในอุปกรณ์ของคุณ · แผนที่โดย OpenStreetMap · เส้นทางโดย OSRM
      </footer>

      {/* Add/Edit form modal */}
      {showForm && (
        <DormitoryForm
          initial={editingDorm}
          onSubmit={handleFormSubmit}
          onClose={closeForm}
        />
      )}
    </div>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <div className="bg-slate-100 rounded-full p-6 mb-6">
        <Building2 className="w-12 h-12 text-slate-300" />
      </div>
      <h2 className="text-xl font-semibold text-slate-600 mb-2">ยังไม่มีหอพักในรายการ</h2>
      <p className="text-sm mb-6 text-center max-w-xs">
        เพิ่มหอพักที่คุณสนใจ แล้วเปรียบเทียบราคา ระยะทาง และต้นทุนจริงได้ทันที
      </p>
      <button onClick={onAdd} className="btn-primary flex items-center gap-2">
        <Plus className="w-4 h-4" />
        เพิ่มหอพักแรก
      </button>
    </div>
  )
}
