// Helper functions for authentication

/**
 * Get the current user from localStorage
 */
export const getCurrentUser = () => {
  if (typeof window === "undefined") return null

  const user = localStorage.getItem("user")
  return user ? JSON.parse(user) : null
}

/**
 * Get the JWT token from localStorage
 */
export const getToken = () => {
  if (typeof window === "undefined") return null

  return localStorage.getItem("token")
}

/**
 * Check if the user is authenticated
 */
export const isAuthenticated = () => {
  return !!getToken()
}

/**
 * Logout the user by removing token and user data
 */
export const logout = () => {
  if (typeof window === "undefined") return

  localStorage.removeItem("token")
  localStorage.removeItem("user")
}

/**
 * Get the authorization header for API requests
 */
export const getAuthHeader = () => {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/**
 * Fetch user data (mock implementation)
 */
export const fetchUserData = async () => {
  const user = getCurrentUser()

  if (!user) {
    throw new Error("No user found")
  }

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  return user
}

