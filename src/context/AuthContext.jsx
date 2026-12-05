import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { EMAIL_DOMAIN_MESSAGE, isInstitutionalEmail } from "@/lib/validators";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true until Firebase has restored the session, so a refresh never flashes a sign-out
  const [loading, setLoading] = useState(true);
  // reload() updates the user object in place, so this counter forces a re-render
  const [, setRefreshCount] = useState(0);

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
  }, []);

  // Only verified @ac.bd users may enter the private workspace.
  const isAllowed = Boolean(user && user.emailVerified && isInstitutionalEmail(user.email));

  const register = useCallback(async (email, password) => {
    if (!isInstitutionalEmail(email)) throw new Error(EMAIL_DOMAIN_MESSAGE);
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await sendEmailVerification(credential.user);
    // The account cannot enter the workspace until the email is verified.
    await signOut(auth);
  }, []);

  const login = useCallback(async (email, password) => {
    if (!isInstitutionalEmail(email)) throw new Error(EMAIL_DOMAIN_MESSAGE);
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  // Re-reads the account (and a fresh ID token) after the user clicked the email link.
  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setRefreshCount((count) => count + 1);
    return auth.currentUser.emailVerified;
  }, []);

  const logout = useCallback(() => signOut(auth), []);

  const value = {
    user,
    loading,
    isAllowed,
    register,
    login,
    resendVerification,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
