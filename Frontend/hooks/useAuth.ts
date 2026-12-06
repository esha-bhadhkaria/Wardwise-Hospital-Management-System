import { useCallback, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authService, type User } from '@/services/auth.service'

export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = authService.getUser()
    if (storedUser) {
      setUser(storedUser)
    }
    setIsLoading(false)
  }, [])

  const loginMutation = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      authService.login(credentials.email, credentials.password),
    onSuccess: (data) => {
      console.log('[Auth Debug] API URL in use:', process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL)
      console.log('[Auth Debug] Login Response:', data)
      console.log('[Auth Debug] JWT Received:', data.token)
      queryClient.clear()
      authService.setToken(data.token)
      console.log('[Auth Debug] Token Stored successfully in sessionStorage')
      authService.setUser(data.user)
      console.log('[Auth Debug] User Stored successfully in sessionStorage')
      setUser(data.user)
      console.log('[Auth Debug] Auth Context updated with user:', data.user)
      console.log('[Auth Debug] Executing redirect to /dashboard...')
      router.replace('/dashboard')
    },
  })

  const logout = useCallback(() => {
    queryClient.cancelQueries()
    queryClient.clear()
    authService.logout()
    setUser(null)
    router.replace('/login')
  }, [queryClient, router])

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    logout,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
  }
}
