"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { springBootApi } from "@/lib/spring-boot-api"

export function useSpringBootAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user?.email && user?.id) {
          // Get or create Spring Boot JWT token
          const response = await springBootApi.login(user.email, user.id)
          springBootApi.setToken(response.token)

          // Store token in localStorage for persistence
          localStorage.setItem("springboot_token", response.token)
          localStorage.setItem("springboot_token_expires", String(Date.now() + response.expiresIn))

          setIsAuthenticated(true)
        } else {
          springBootApi.clearToken()
          localStorage.removeItem("springboot_token")
          localStorage.removeItem("springboot_token_expires")
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error("[v0] Spring Boot auth error:", error)
        setIsAuthenticated(false)
      } finally {
        setIsLoading(false)
      }
    }

    // Check for existing token first
    const existingToken = localStorage.getItem("springboot_token")
    const expiresAt = localStorage.getItem("springboot_token_expires")

    if (existingToken && expiresAt && Date.now() < Number(expiresAt)) {
      springBootApi.setToken(existingToken)
      setIsAuthenticated(true)
      setIsLoading(false)
    } else {
      initAuth()
    }
  }, [])

  return { isAuthenticated, isLoading }
}
