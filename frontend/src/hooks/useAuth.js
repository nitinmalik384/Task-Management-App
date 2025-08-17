// src/hooks/useAuth.js
import { useEffect, useState } from "react";
import { AuthAPI } from "../api/client";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setReady(true);
      return;
    }
    AuthAPI.me()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const login = async (username, password) => {
    const res = await AuthAPI.login(username, password);
    localStorage.setItem("token", res.data.access_token);
    const me = await AuthAPI.me();
    setUser(me.data);
  };

  const signup = async (username, password) => {
    const res = await AuthAPI.signup(username, password);
    localStorage.setItem("token", res.data.access_token);
    const me = await AuthAPI.me();
    setUser(me.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return { user, ready, login, signup, logout };
}
