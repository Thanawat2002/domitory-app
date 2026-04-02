'use client'
import { Building2, Map, BarChart3, GitCompare } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavbarProps {
  activeView: 'list' | 'map' | 'compare'
  onViewChange: (view: 'list' | 'map' | 'compare') => void
  compareCount: number
}

export default function Navbar({ activeView, onViewChange, compareCount }: NavbarProps) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-sky-600 text-white p-1.5 rounded-lg">
            <Building2 className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900 text-sm sm:text-base">
            หอพักเปรียบเทียบ
          </span>
        </div>

        {/* View tabs */}
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => onViewChange('list')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all',
              activeView === 'list'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">รายการ</span>
          </button>
          <button
            onClick={() => onViewChange('map')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all',
              activeView === 'map'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <Map className="w-4 h-4" />
            <span className="hidden sm:inline">แผนที่</span>
          </button>
          <button
            onClick={() => onViewChange('compare')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all relative',
              activeView === 'compare'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <GitCompare className="w-4 h-4" />
            <span className="hidden sm:inline">เปรียบเทียบ</span>
            {compareCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {compareCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right side */}
        <div className="shrink-0 text-xs text-slate-500 hidden sm:block">
          ข้อมูล mock — prototype
        </div>
      </div>
    </header>
  )
}
