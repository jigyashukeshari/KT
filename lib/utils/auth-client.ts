/**
 * Client-side Authentication Utility
 * Handles token storage and authentication checks for admin panel
 */

export const AuthService = {
  /**
   * Get access token from localStorage
   */
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  },

  /**
   * Get admin user data from localStorage
   */
  getUser(): any | null {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("adminUser");
    return user ? JSON.parse(user) : null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    const token = this.getToken();

    if (token) {
      try {
        // Call logout API
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (error) {
        console.error("Logout error:", error);
      }
    }

    // Clear localStorage
    localStorage.removeItem("accessToken");
    localStorage.removeItem("adminUser");

    // Redirect to login
    window.location.href = "/admin/login";
  },

  /**
   * Make authenticated API request
   */
  async fetchWithAuth(
    url: string,
    options: RequestInit = {},
  ): Promise<Response> {
    const token = this.getToken();

    if (!token) {
      throw new Error("No access token found");
    }

    const headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // If unauthorized, logout
    if (response.status === 401) {
      await this.logout();
      throw new Error("Session expired");
    }

    return response;
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<boolean> {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include", // Send cookies
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();

      if (data.success && data.data?.accessToken) {
        localStorage.setItem("accessToken", data.data.accessToken);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Token refresh error:", error);
      return false;
    }
  },
};
