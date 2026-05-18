import { useEffect, useState } from "react";
import { getMe } from "../api/authApi";
import { useAuthStore } from "../store/authStore";

export function useAuthInit() {
  const [loading, setLoading] = useState(true);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    getMe()
      .then(({ data }) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [accessToken, setUser, logout]);

  return loading;
}
