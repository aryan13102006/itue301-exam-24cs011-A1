import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const KEY = 'swiftparcel:auth';
function readSaved() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { customer: null, token: null, role: null }; }
  catch { return { customer: null, token: null, role: null }; }
}
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSaved);
  const login = useCallback((customer, token) => {
    const next = { customer, token, role: customer.role };
    localStorage.setItem(KEY, JSON.stringify(next));
    setAuth(next);
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setAuth({ customer: null, token: null, role: null });
  }, []);
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
