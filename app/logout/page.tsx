"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

import { LoadingScreen } from "@/components/loading-screen"

export default function LogoutPage() {
  const { logout } = useAuth()

  useEffect(() => {
    const performLogout = async () => {
      await logout()
    }

    performLogout()
  }, [logout])

  return <LoadingScreen message="Logging out..." fullScreen={true} />
}

