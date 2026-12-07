import {
  useEffect, useState, useCallback, createContext, useContext, useMemo, useRef,
  type ReactNode,
} from "react";
import type { safeUser } from "../dbforfrontend/user";
import { readAccessToken, refreshAccessToken, resolvedSession } from "./tokener";
import { useNavigate } from "react-router";

export type AuthCtx = {
  user: safeUser | null;
  loading: boolean;
  sync: () => Promise<void>;
};

export const AuthContext = createContext<AuthCtx | null>(null);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<safeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate()
  const inFlight = useRef(false);

  const sync = useCallback(async () => {
    const user = await resolvedSession() 
    setUser(user);
    setLoading(false);
  }, []);
  
  const keepAlive = useCallback(async () => {
    console.log("keepAlive running")
    
    if (!(await refreshAccessToken())) {
       
      console.log("user after that" , user)
      return setUser(null);
    } 
    setUser(await readAccessToken());
  }, []);
    useEffect(() => {
    sync();
    const onFocus = () => sync();
    window.addEventListener("focus", onFocus);
    const id = setInterval(keepAlive, 50_000);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [sync]);

  const value = useMemo(() => ({ user, loading, sync }), [user, loading, sync]);

  return <AuthContext.Provider value={value}>
{    
     children

    }
  </AuthContext.Provider>;
}


