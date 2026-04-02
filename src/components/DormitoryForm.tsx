'use client'
import { useState, useEffect, useRef } from 'react'
import { X, MapPin, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { Dormitory, RoomType, WaterBillingType, ElectricBillingType } from '@/types/dormitory'
import { geocodeAddress, NominatimResult } from '@/lib/nominatim'
import { cn } from '@/lib/utils'

type FormData = Omit<Dormitory, 'id' | 'lastUpdated'>

const emptyForm: FormData = {
  name: '',
  address: '',
  district: '',
  lat: 0,
  lng: 0,
  images: [],
  phone: '',
  website: '',
  lineId: '',
  rentPerMonth: 0,
  roomType: 'studio',
  roomSizeSqm: undefined,
  water: { type: 'per_unit', perUnitRate: 18, estimatedMonthly: 180 },
  electric: { type: 'per_unit', perUnitRate: 7, estimatedMonthly: 700 },
  internetFee: null,
  parkingCar: { available: false, type: 'none' },
  parkingMotorcycle: { available: false, type: 'none' },
  amenities: {
    airConditioner: false,
    fan: false,
    furniture: false,
    refrigerator: false,
    microwave: false,
    privateBathroom: false,
    waterHeater: false,
    tv: false,
    wardrobe: false,
  },
  wifi: false,
  wifiSpeedMbps: undefined,
  security: { guard24h: false, cctv: false, keycard: false, fingerprint: false },
  petsAllowed: false,
  laundry: 'none',
  nearbyConvenience: false,
  nearbyPublicTransport: false,
  publicTransportDetails: '',
  availableRooms: undefined,
}

interface Props {
  initial?: Dormitory
  onSubmit: (data: FormData) => void
  onClose: () => void
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors"
      >
        <span className="font-semibold text-slate-800 text-sm">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>
      {open && <div className="p-4 space-y-4">{children}</div>}
    </div>
  )
}

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  )
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        'w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent',
        className,
      )}
    />
  )
}

function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        'w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white',
        className,
      )}
    />
  )
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-sky-600"
      />
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  )
}

export default function DormitoryForm({ initial, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<FormData>(
    initial ? { ...initial } : { ...emptyForm },
  )
  const [geoQuery, setGeoQuery] = useState('')
  const [geoResults, setGeoResults] = useState<NominatimResult[]>([])
  const [geoLoading, setGeoLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchBoxRef = useRef<HTMLDivElement>(null)

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  // Pre-fill geocode query from address
  useEffect(() => {
    if (initial?.address) setGeoQuery(initial.address)
  }, [initial])

  // Debounced autocomplete — fires 500ms after user stops typing
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!geoQuery.trim() || geoQuery.length < 3) {
      setGeoResults([])
      setShowDropdown(false)
      return
    }
    debounceRef.current = setTimeout(async () => {
      setGeoLoading(true)
      try {
        const res = await geocodeAddress(geoQuery)
        setGeoResults(res)
        setShowDropdown(res.length > 0)
      } finally {
        setGeoLoading(false)
      }
    }, 500)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [geoQuery])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const pickGeoResult = (r: NominatimResult) => {
    setForm((f) => ({
      ...f,
      address: r.display_name,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
    }))
    setGeoResults([])
    setShowDropdown(false)
    setGeoQuery(r.display_name)
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'กรุณากรอกชื่อหอพัก'
    if (!form.address.trim()) e.address = 'กรุณากรอกที่อยู่'
    if (!form.district.trim()) e.district = 'กรุณากรอกย่าน/เขต'
    if (!form.rentPerMonth || form.rentPerMonth <= 0) e.rent = 'กรุณากรอกค่าเช่า'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) onSubmit(form)
  }

  // Water billing helpers
  const updateWater = (patch: Partial<FormData['water']>) =>
    set('water', { ...form.water, ...patch })
  const updateElectric = (patch: Partial<FormData['electric']>) =>
    set('electric', { ...form.electric, ...patch })
  const updateAmenities = (key: keyof FormData['amenities'], val: boolean) =>
    set('amenities', { ...form.amenities, [key]: val })
  const updateSecurity = (key: keyof FormData['security'], val: boolean) =>
    set('security', { ...form.security, [key]: val })

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-6 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="text-lg font-bold text-slate-900">
            {initial ? 'แก้ไขข้อมูลหอพัก' : 'เพิ่มหอพักใหม่'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* ข้อมูลพื้นฐาน */}
          <Section title="ข้อมูลพื้นฐาน">
            <Field label="ชื่อหอพัก" required>
              <Input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="เช่น ลลิล เรสซิเดนซ์ อ่อนนุช"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </Field>

            <Field label="ที่อยู่ (ค้นหาจากแผนที่)" required>
              <div className="relative" ref={searchBoxRef}>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={geoQuery}
                    onChange={(e) => { setGeoQuery(e.target.value); setShowDropdown(true) }}
                    onFocus={() => geoResults.length > 0 && setShowDropdown(true)}
                    onKeyDown={(e) => e.key === 'Escape' && setShowDropdown(false)}
                    placeholder="พิมพ์ชื่อสถานที่ ที่อยู่ หรือ office..."
                    className="w-full pl-9 pr-9 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {geoLoading
                      ? <Loader2 className="w-4 h-4 text-sky-500 animate-spin" />
                      : geoQuery && <button type="button" onClick={() => { setGeoQuery(''); setGeoResults([]); setShowDropdown(false) }}>
                          <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                        </button>
                    }
                  </div>
                </div>

                {/* Autocomplete dropdown */}
                {showDropdown && geoResults.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                    {geoResults.slice(0, 6).map((r) => (
                      <button
                        key={r.place_id}
                        type="button"
                        onMouseDown={(e) => { e.preventDefault(); pickGeoResult(r) }}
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
              {/* Manual address input */}
              <Input
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="หรือพิมพ์ที่อยู่โดยตรง..."
                className="mt-2"
              />

              {/* Lat/Lng manual input */}
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-600">พิกัด GPS (ถ้าค้นหาผิด แก้ตรงนี้)</p>
                  <a
                    href="https://maps.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-sky-500 hover:underline flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> เปิด Google Maps
                  </a>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Latitude (เหนือ-ใต้)</p>
                    <Input
                      type="number"
                      step="0.00001"
                      value={form.lat || ''}
                      onChange={(e) => set('lat', parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 13.7563"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Longitude (ออก-ตก)</p>
                    <Input
                      type="number"
                      step="0.00001"
                      value={form.lng || ''}
                      onChange={(e) => set('lng', parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 100.5018"
                    />
                  </div>
                </div>
                {form.lat !== 0 && form.lng !== 0 && (
                  <div className="flex items-center justify-between bg-sky-50 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 text-xs text-sky-700">
                      <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span>{form.lat.toFixed(5)}, {form.lng.toFixed(5)}</span>
                    </div>
                    <a
                      href={`https://maps.google.com/?q=${form.lat},${form.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-sky-500 hover:underline"
                    >
                      ตรวจสอบบน Maps →
                    </a>
                  </div>
                )}
                <p className="text-xs text-slate-400">
                  วิธีหาพิกัด: เปิด Google Maps → คลิกขวาที่ตำแหน่ง → copy ตัวเลขแรกสองตัว
                </p>
              </div>
              {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="ย่าน/เขต" required>
                <Input
                  value={form.district}
                  onChange={(e) => set('district', e.target.value)}
                  placeholder="เช่น อ่อนนุช, รัชดา"
                />
                {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district}</p>}
              </Field>
              <Field label="จำนวนห้องว่าง">
                <Input
                  type="number"
                  min={0}
                  value={form.availableRooms ?? ''}
                  onChange={(e) => set('availableRooms', e.target.value === '' ? undefined : Number(e.target.value))}
                  placeholder="ไม่ระบุ"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="ค่าเช่า/เดือน (บาท)" required>
                <Input
                  type="number"
                  min={0}
                  step={100}
                  value={form.rentPerMonth || ''}
                  onChange={(e) => set('rentPerMonth', Number(e.target.value))}
                  placeholder="เช่น 6500"
                />
                {errors.rent && <p className="text-xs text-red-500 mt-1">{errors.rent}</p>}
              </Field>
              <Field label="ประเภทห้อง">
                <Select value={form.roomType} onChange={(e) => set('roomType', e.target.value as RoomType)}>
                  <option value="single">เดี่ยว</option>
                  <option value="double">คู่</option>
                  <option value="studio">สตูดิโอ</option>
                </Select>
              </Field>
            </div>

            <Field label="ขนาดห้อง (ตร.ม.)">
              <Input
                type="number"
                min={0}
                value={form.roomSizeSqm ?? ''}
                onChange={(e) => set('roomSizeSqm', e.target.value === '' ? undefined : Number(e.target.value))}
                placeholder="เช่น 28"
              />
            </Field>
          </Section>

          {/* ค่าใช้จ่ายเพิ่มเติม */}
          <Section title="ค่าใช้จ่ายเพิ่มเติม">
            {/* ค่าน้ำ */}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">ค่าน้ำ</label>
              <Select
                value={form.water.type}
                onChange={(e) => updateWater({ type: e.target.value as WaterBillingType })}
                className="mb-2"
              >
                <option value="flat">เหมาจ่าย (บาท/เดือน)</option>
                <option value="per_unit">ตามยูนิต (บาท/ยูนิต)</option>
                <option value="meter">ตามมิเตอร์การประปา</option>
              </Select>
              {form.water.type === 'flat' && (
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={form.water.flatAmount ?? ''}
                    onChange={(e) => updateWater({ flatAmount: Number(e.target.value), estimatedMonthly: Number(e.target.value) })}
                    placeholder="จำนวนเงิน บาท/เดือน"
                  />
                </div>
              )}
              {form.water.type === 'per_unit' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ราคา/ยูนิต (บาท)</p>
                    <Input
                      type="number"
                      min={0}
                      step={0.5}
                      value={form.water.perUnitRate ?? ''}
                      onChange={(e) => updateWater({ perUnitRate: Number(e.target.value) })}
                      placeholder="เช่น 18"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ค่าน้ำเดือนละ (ประมาณ)</p>
                    <Input
                      type="number"
                      min={0}
                      value={form.water.estimatedMonthly ?? ''}
                      onChange={(e) => updateWater({ estimatedMonthly: Number(e.target.value) })}
                      placeholder="เช่น 180"
                    />
                  </div>
                </div>
              )}
              {form.water.type === 'meter' && (
                <Input
                  type="number"
                  min={0}
                  value={form.water.estimatedMonthly ?? ''}
                  onChange={(e) => updateWater({ estimatedMonthly: Number(e.target.value) })}
                  placeholder="ค่าน้ำโดยประมาณ บาท/เดือน"
                />
              )}
            </div>

            {/* ค่าไฟ */}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">ค่าไฟ</label>
              <Select
                value={form.electric.type}
                onChange={(e) => updateElectric({ type: e.target.value as ElectricBillingType })}
                className="mb-2"
              >
                <option value="flat">เหมาจ่าย (บาท/เดือน)</option>
                <option value="per_unit">ตามยูนิต (บาท/ยูนิต)</option>
                <option value="meter">ตามมิเตอร์ MEA/PEA</option>
              </Select>
              {form.electric.type === 'flat' && (
                <Input
                  type="number"
                  min={0}
                  value={form.electric.flatAmount ?? ''}
                  onChange={(e) => updateElectric({ flatAmount: Number(e.target.value), estimatedMonthly: Number(e.target.value) })}
                  placeholder="จำนวนเงิน บาท/เดือน"
                />
              )}
              {form.electric.type === 'per_unit' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ราคา/ยูนิต (บาท)</p>
                    <Input
                      type="number"
                      min={0}
                      step={0.5}
                      value={form.electric.perUnitRate ?? ''}
                      onChange={(e) => updateElectric({ perUnitRate: Number(e.target.value) })}
                      placeholder="เช่น 7"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ค่าไฟเดือนละ (ประมาณ)</p>
                    <Input
                      type="number"
                      min={0}
                      value={form.electric.estimatedMonthly ?? ''}
                      onChange={(e) => updateElectric({ estimatedMonthly: Number(e.target.value) })}
                      placeholder="เช่น 700"
                    />
                  </div>
                </div>
              )}
              {form.electric.type === 'meter' && (
                <Input
                  type="number"
                  min={0}
                  value={form.electric.estimatedMonthly ?? ''}
                  onChange={(e) => updateElectric({ estimatedMonthly: Number(e.target.value) })}
                  placeholder="ค่าไฟโดยประมาณ บาท/เดือน"
                />
              )}
            </div>

            {/* อินเตอร์เน็ต */}
            <Field label="ค่าอินเตอร์เน็ต/เดือน (บาท)">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={form.internetFee === null}
                    onChange={(e) => set('internetFee', e.target.checked ? null : 0)}
                    className="w-4 h-4 accent-sky-600"
                  />
                  <span className="text-sm text-slate-700">ฟรี</span>
                </label>
                {form.internetFee !== null && (
                  <Input
                    type="number"
                    min={0}
                    step={50}
                    value={form.internetFee ?? ''}
                    onChange={(e) => set('internetFee', Number(e.target.value))}
                    placeholder="เช่น 300"
                  />
                )}
              </div>
            </Field>

            {/* ที่จอดรถ */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">ที่จอดรถยนต์</p>
                <Checkbox
                  label="มีที่จอดรถ"
                  checked={form.parkingCar.available}
                  onChange={(v) => set('parkingCar', { ...form.parkingCar, available: v, type: v ? 'free' : 'none' })}
                />
                {form.parkingCar.available && (
                  <div className="mt-2 space-y-2 pl-1">
                    <Select
                      value={form.parkingCar.type}
                      onChange={(e) => set('parkingCar', { ...form.parkingCar, type: e.target.value as 'free' | 'paid' | 'none' })}
                    >
                      <option value="free">ฟรี</option>
                      <option value="paid">มีค่าใช้จ่าย</option>
                    </Select>
                    {form.parkingCar.type === 'paid' && (
                      <Input
                        type="number"
                        min={0}
                        value={form.parkingCar.feePerMonth ?? ''}
                        onChange={(e) => set('parkingCar', { ...form.parkingCar, feePerMonth: Number(e.target.value) })}
                        placeholder="บาท/เดือน"
                      />
                    )}
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">ที่จอดมอเตอร์ไซค์</p>
                <Checkbox
                  label="มีที่จอดมอ."
                  checked={form.parkingMotorcycle.available}
                  onChange={(v) => set('parkingMotorcycle', { ...form.parkingMotorcycle, available: v, type: v ? 'free' : 'none' })}
                />
                {form.parkingMotorcycle.available && (
                  <div className="mt-2 space-y-2 pl-1">
                    <Select
                      value={form.parkingMotorcycle.type}
                      onChange={(e) => set('parkingMotorcycle', { ...form.parkingMotorcycle, type: e.target.value as 'free' | 'paid' | 'none' })}
                    >
                      <option value="free">ฟรี</option>
                      <option value="paid">มีค่าใช้จ่าย</option>
                    </Select>
                    {form.parkingMotorcycle.type === 'paid' && (
                      <Input
                        type="number"
                        min={0}
                        value={form.parkingMotorcycle.feePerMonth ?? ''}
                        onChange={(e) => set('parkingMotorcycle', { ...form.parkingMotorcycle, feePerMonth: Number(e.target.value) })}
                        placeholder="บาท/เดือน"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </Section>

          {/* สิ่งอำนวยความสะดวก */}
          <Section title="สิ่งอำนวยความสะดวกในห้อง" defaultOpen={false}>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { key: 'airConditioner', label: '❄️ แอร์' },
                  { key: 'fan', label: '🌀 พัดลม' },
                  { key: 'furniture', label: '🛏️ เฟอร์นิเจอร์ครบ' },
                  { key: 'refrigerator', label: '🧊 ตู้เย็น' },
                  { key: 'microwave', label: '📡 ไมโครเวฟ' },
                  { key: 'privateBathroom', label: '🚿 ห้องน้ำในห้อง' },
                  { key: 'waterHeater', label: '♨️ น้ำอุ่น' },
                  { key: 'tv', label: '📺 ทีวี' },
                  { key: 'wardrobe', label: '🗄️ ตู้เสื้อผ้า' },
                ] as const
              ).map(({ key, label }) => (
                <Checkbox
                  key={key}
                  label={label}
                  checked={form.amenities[key]}
                  onChange={(v) => updateAmenities(key, v)}
                />
              ))}
            </div>

            {/* WiFi */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <Checkbox label="🌐 มี WiFi" checked={form.wifi} onChange={(v) => set('wifi', v)} />
              {form.wifi && (
                <div className="pl-6">
                  <Input
                    type="number"
                    min={0}
                    value={form.wifiSpeedMbps ?? ''}
                    onChange={(e) => set('wifiSpeedMbps', e.target.value === '' ? undefined : Number(e.target.value))}
                    placeholder="ความเร็ว Mbps (ไม่บังคับ)"
                    className="max-w-[200px]"
                  />
                </div>
              )}
            </div>
          </Section>

          {/* ความปลอดภัย */}
          <Section title="ความปลอดภัย" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-2">
              <Checkbox label="🛡️ รปภ. 24 ชม." checked={form.security.guard24h} onChange={(v) => updateSecurity('guard24h', v)} />
              <Checkbox label="📹 กล้อง CCTV" checked={form.security.cctv} onChange={(v) => updateSecurity('cctv', v)} />
              <Checkbox label="🔑 คีย์การ์ด" checked={form.security.keycard} onChange={(v) => updateSecurity('keycard', v)} />
              <Checkbox label="👆 ลายนิ้วมือ" checked={form.security.fingerprint} onChange={(v) => updateSecurity('fingerprint', v)} />
            </div>
          </Section>

          {/* กฎและอื่นๆ */}
          <Section title="กฎและสิ่งแวดล้อม" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-2">
              <Checkbox label="🐾 เลี้ยงสัตว์ได้" checked={form.petsAllowed} onChange={(v) => set('petsAllowed', v)} />
              <Checkbox label="🏪 ร้านสะดวกซื้อใกล้" checked={form.nearbyConvenience} onChange={(v) => set('nearbyConvenience', v)} />
              <Checkbox label="🚇 ใกล้ขนส่งสาธารณะ" checked={form.nearbyPublicTransport} onChange={(v) => set('nearbyPublicTransport', v)} />
            </div>

            {form.nearbyPublicTransport && (
              <Field label="รายละเอียดขนส่งสาธารณะ">
                <Input
                  value={form.publicTransportDetails ?? ''}
                  onChange={(e) => set('publicTransportDetails', e.target.value)}
                  placeholder="เช่น BTS อ่อนนุช 600 ม."
                />
              </Field>
            )}

            <Field label="ซักผ้า">
              <Select value={form.laundry} onChange={(e) => set('laundry', e.target.value as Dormitory['laundry'])}>
                <option value="in_room">เครื่องซักผ้าในห้อง</option>
                <option value="shared">ซักรวม (มีค่าใช้จ่าย)</option>
                <option value="none">ไม่มี</option>
              </Select>
            </Field>
          </Section>

          {/* ติดต่อ */}
          <Section title="ข้อมูลติดต่อ (ไม่บังคับ)" defaultOpen={false}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="เบอร์โทร">
                <Input value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} placeholder="เช่น 02-123-4567" />
              </Field>
              <Field label="LINE ID">
                <Input value={form.lineId ?? ''} onChange={(e) => set('lineId', e.target.value)} placeholder="เช่น @dormitory" />
              </Field>
              <Field label="เว็บไซต์" hint="ไม่ต้องใส่ก็ได้">
                <Input value={form.website ?? ''} onChange={(e) => set('website', e.target.value)} placeholder="https://..." />
              </Field>
            </div>
          </Section>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 btn-secondary">
              ยกเลิก
            </button>
            <button type="submit" className="flex-1 btn-primary">
              {initial ? 'บันทึกการแก้ไข' : 'เพิ่มหอพัก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
