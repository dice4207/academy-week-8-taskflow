import { createContext, useContext, useState } from 'react';
import { authenticate } from '../api/tasksApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Keep this lab's token in memory. Refreshing the page signs you out.
  const [session, setSession] = useState(null);
  const signIn = async (mode, credentials) => setSession(await authenticate(mode, credentials));
  const signOut = () => setSession(null);
  return <AuthContext.Provider value={{ session, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
