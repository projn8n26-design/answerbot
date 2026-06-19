'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, MessageSquare, Calendar,
  BookOpen, Settings, CreditCard, LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/dashboard',               label: 'الرئيسية',      icon: LayoutDashboard },
  { href: '/dashboard/conversations', label: 'المحادثات',     icon: MessageSquare },
  { href: '/dashboard/appointments',  label: 'المواعيد',      icon: Calendar },
  { href: '/dashboard/knowledge',     label: 'قاعدة المعرفة', icon: BookOpen },
  { href: '/dashboard/settings',      label: 'الإعدادات',     icon: Settings },
  { href: '/dashboard/billing',       label: 'الاشتراك',      icon: CreditCard },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 bg-white border-l flex flex-col h-screen sticky top-0" dir="rtl">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-blue-600">AnswerBot</h1>
        <p className="text-xs text-gray-500 mt-1">منصة الرد الذكي</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t">
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 w-full transition-colors">
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  )
}
