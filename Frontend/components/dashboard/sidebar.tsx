'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import type { User } from '@/services/auth.service'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Package,
  Wrench,
  Clock,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

interface SidebarProps {
  user: User
  isCollapsed: boolean
}

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  visible?: boolean
  badge?: string
}

export function Sidebar({ user, isCollapsed }: SidebarProps) {
  const pathname = usePathname()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const role = user.role?.name

  const isAdmin = role === 'admin'
  const isDoctor = role === 'doctor'
  const isNurse = role === 'nurse'
  const isSupervisor = role === 'supervisor'
  const isCleaner = role === 'cleaner'
  const isCook = role === 'cook'
  const isLabTech = role === 'lab_technician'
  const isElectrician = role === 'electrician'
  const isRoom = role === 'patient_room'

  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
      visible: true,
    },
    {
      label: 'Patients',
      href: '/patients',
      icon: <Users className="w-4 h-4" />,
      visible: isAdmin || isSupervisor || isDoctor || isNurse,
    },
    {
      label: 'Tasks',
      href: '/tasks',
      icon: <CheckSquare className="w-4 h-4" />,
      visible: true, // Visible to all roles (for room: filtered to room tasks)
    },
    {
      label: 'Patient Requests',
      href: '/patient-requests',
      icon: <Clock className="w-4 h-4" />,
      visible: isAdmin || isSupervisor || isNurse || isCleaner || isCook || isRoom,
    },
    {
      label: 'Lab Requests',
      href: '/lab-requests',
      icon: <HelpCircle className="w-4 h-4" />,
      visible: isAdmin || isSupervisor || isDoctor || isNurse || isLabTech,
    },
    {
      label: 'Inventory',
      href: '/inventory',
      icon: <Package className="w-4 h-4" />,
      visible: isAdmin || isSupervisor || isNurse || isDoctor || isLabTech,
    },
    {
      label: 'Maintenance',
      href: '/maintenance',
      icon: <Wrench className="w-4 h-4" />,
      visible: isAdmin || isSupervisor || isElectrician || isCleaner,
    },
    {
      label: 'Rooms',
      href: '/rooms',
      icon: <BarChart3 className="w-4 h-4" />,
      visible: isAdmin || isSupervisor,
    },
    {
      label: 'Audit Logs',
      href: '/audit-logs',
      icon: <BarChart3 className="w-4 h-4" />,
      visible: isAdmin || isSupervisor,
    },
    {
      label: 'Users',
      href: '/users',
      icon: <Users className="w-4 h-4" />,
      visible: isAdmin || isSupervisor,
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: <Settings className="w-4 h-4" />,
      visible: !isRoom,
    },
  ]

  const visibleItems = navItems.filter((item) => item.visible)

  const renderNavContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full bg-card">
      {/* Logo */}
      <div className={cn("px-4 py-6 border-b border-border bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center transition-all duration-300", collapsed ? "px-2" : "px-4")}>
        <div className="flex items-center gap-3 w-full justify-center">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent text-white flex items-center justify-center shadow-md shrink-0">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 transition-opacity duration-300">
              <h1 className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent truncate">WardWise</h1>
              <p className="text-xs text-muted-foreground truncate">Healthcare SaaS</p>
            </div>
          )}
        </div>
      </div>

      {/* User Info */}
      <div className={cn("px-4 py-4 border-b border-border bg-card/50 flex justify-center transition-all duration-300", collapsed ? "px-2" : "px-4")}>
        <div className="flex items-center gap-3 w-full justify-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-semibold shadow-md shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 transition-opacity duration-300">
              <p className="font-medium text-sm text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground capitalize truncate">{role.replace('_', ' ')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 overflow-auto py-4", collapsed ? "px-1" : "px-2")}>
        <div className="space-y-1">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="group relative flex justify-center w-full"
            >
              <div
                className={cn(
                  'flex items-center px-3 py-2 rounded-lg transition-all w-full',
                  collapsed ? 'w-10 h-10 p-0 justify-center' : 'gap-3',
                  pathname === item.href
                    ? 'bg-gradient-to-r from-primary to-accent text-white shadow-md'
                    : 'text-foreground hover:bg-primary/10'
                )}
              >
                <div className="shrink-0">{item.icon}</div>
                {!collapsed && <span className="text-sm font-medium flex-1 truncate">{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent text-accent-foreground shrink-0">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Tooltip */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2 py-1 bg-popover text-popover-foreground text-xs rounded border border-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md z-50">
                  {item.label}
                </div>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-border flex justify-center">
        <Button
          onClick={logout}
          variant="outline"
          className={cn("w-full transition-all duration-300 justify-start group relative", collapsed ? "w-10 h-10 p-0 justify-center" : "")}
        >
          <LogOut className={cn("w-4 h-4 shrink-0", !collapsed && "mr-2")} />
          {!collapsed && <span>Logout</span>}

          {/* Tooltip */}
          {collapsed && (
            <div className="absolute left-full ml-3 px-2 py-1 bg-popover text-popover-foreground text-xs rounded border border-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md z-50">
              Logout
            </div>
          )}
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn("hidden md:flex md:flex-col bg-card border-r border-border shadow-sm transition-all duration-300 ease-in-out h-screen shrink-0", isCollapsed ? "w-[72px]" : "w-64")}>
        {renderNavContent(isCollapsed)}
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild className="md:hidden">
          <Button size="icon" variant="ghost" className="absolute left-4 top-4 z-40">
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0 border-r border-border">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          {renderNavContent(false)}
        </SheetContent>
      </Sheet>
    </>
  )
}
