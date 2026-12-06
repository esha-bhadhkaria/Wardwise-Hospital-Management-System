'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { useChangePassword } from '@/hooks/useUser'
import { useToast } from '@/components/providers/toast-provider'
import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import {
  Loader2,
  KeyRound,
  User,
  Mail,
  Shield,
  MapPin,
  Clock,
  Palette,
  Sun,
  Moon,
  Laptop,
  Check,
} from 'lucide-react'
import { format } from 'date-fns'

export default function SettingsPage() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const changePassword = useChangePassword()
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  // Tabs state
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'theme'>('profile')

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Avoid hydration mismatch for next-themes
  useEffect(() => {
    setMounted(true)
    if (user && user.role?.name === 'patient_room') {
      router.push('/dashboard')
    }
  }, [user, router])

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (!currentPassword || !newPassword || !confirmPassword) {
      error('Error', 'All password fields are required.')
      return
    }

    if (newPassword !== confirmPassword) {
      error('Error', 'New passwords do not match.')
      return
    }

    changePassword.mutate(
      {
        staffId: user.staffId,
        currentPassword,
        newPassword,
      },
      {
        onSuccess: () => {
          success('Password changed successfully')
          setCurrentPassword('')
          setNewPassword('')
          setConfirmPassword('')
        },
        onError: (err: any) => {
          error('Failed to change password', err?.response?.data?.message ?? 'Please try again.')
        },
      }
    )
  }

  const formatSafeDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'PPP p')
    } catch {
      return '—'
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Manage your personal profile, credentials, and theme settings.
        </p>
      </div>

      {/* Tabs Layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation Sidebar */}
        <div className="flex flex-row lg:flex-col gap-2 lg:w-64 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          <Button
            variant={activeTab === 'profile' ? 'default' : 'ghost'}
            className="justify-start gap-3 h-11 shrink-0 lg:w-full"
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-4 h-4" />
            My Profile
          </Button>
          <Button
            variant={activeTab === 'password' ? 'default' : 'ghost'}
            className="justify-start gap-3 h-11 shrink-0 lg:w-full"
            onClick={() => setActiveTab('password')}
          >
            <KeyRound className="w-4 h-4" />
            Security & Password
          </Button>
          <Button
            variant={activeTab === 'theme' ? 'default' : 'ghost'}
            className="justify-start gap-3 h-11 shrink-0 lg:w-full"
            onClick={() => setActiveTab('theme')}
          >
            <Palette className="w-4 h-4" />
            Theme Preferences
          </Button>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 max-w-2xl">
          {/* MY PROFILE TAB */}
          {activeTab === 'profile' && user && (
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>My Profile</CardTitle>
                <CardDescription>
                  Detailed information about your user account and hospital credentials.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4 pb-4 border-b border-border">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg uppercase select-none">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg">{user.name}</h3>
                    <p className="text-xs text-muted-foreground uppercase font-mono tracking-wider">
                      Staff ID: {user.staffId}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Email Address
                    </p>
                    <p className="font-semibold text-foreground">{user.email || '—'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" /> Security Role
                    </p>
                    <p className="font-semibold text-foreground capitalize">
                      {user.role?.name ? user.role.name.replace('_', ' ') : '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> Assigned Ward
                    </p>
                    <p className="font-semibold text-foreground">{user.assignedWard || 'Unassigned / Global'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Account Created
                    </p>
                    <p className="font-semibold text-foreground">{formatSafeDate(user.createdAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* CHANGE PASSWORD TAB */}
          {activeTab === 'password' && (
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-primary" />
                  Change Password
                </CardTitle>
                <CardDescription>
                  Update your credentials to maintain account security.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Current Password
                    </label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-10"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      New Password
                    </label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-10"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Confirm New Password
                    </label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-10"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={changePassword.isPending}
                    className="w-full gap-2 mt-2"
                  >
                    {changePassword.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* THEME PREFERENCES TAB */}
          {activeTab === 'theme' && mounted && (
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  Theme Preferences
                </CardTitle>
                <CardDescription>
                  Personalize your dashboard theme style.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {/* Light mode */}
                  <button
                    onClick={() => {
                      setTheme('light')
                      success('Theme Updated', 'Applied Light mode style.')
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all hover:bg-muted/40 cursor-pointer ${
                      theme === 'light' ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-border'
                    }`}
                  >
                    <Sun className="w-6 h-6 text-yellow-500 mb-2" />
                    <span className="text-xs font-semibold text-foreground">Light Mode</span>
                    {theme === 'light' && <Check className="w-3 h-3 text-primary mt-1" />}
                  </button>

                  {/* Dark mode */}
                  <button
                    onClick={() => {
                      setTheme('dark')
                      success('Theme Updated', 'Applied Dark mode style.')
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all hover:bg-muted/40 cursor-pointer ${
                      theme === 'dark' ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-border'
                    }`}
                  >
                    <Moon className="w-6 h-6 text-indigo-400 mb-2" />
                    <span className="text-xs font-semibold text-foreground">Dark Mode</span>
                    {theme === 'dark' && <Check className="w-3 h-3 text-primary mt-1" />}
                  </button>

                  {/* System mode */}
                  <button
                    onClick={() => {
                      setTheme('system')
                      success('Theme Updated', 'Applied System Synchronization.')
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all hover:bg-muted/40 cursor-pointer ${
                      theme === 'system' ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-border'
                    }`}
                  >
                    <Laptop className="w-6 h-6 text-blue-500 mb-2" />
                    <span className="text-xs font-semibold text-foreground">System Sync</span>
                    {theme === 'system' && <Check className="w-3 h-3 text-primary mt-1" />}
                  </button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
