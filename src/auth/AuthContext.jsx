import { createContext, useContext, useEffect, useState } from "react";

/**
 * LOCAL AUTH (no Firebase) backed entirely by localStorage.
 *
 * - Accounts live in localStorage key `mm_accounts` (a map keyed by lowercased
 *   email). Sign-up creates one; sign-in validates against it.
 * - The active session lives under `mm_user`. "Remember me" decides where:
 *     remembered  -> localStorage   (survives closing the browser)
 *     not remembered -> sessionStorage (cleared when the browser closes)
 *   On startup we check sessionStorage first, then localStorage.
 *
 * NOTE: passwords are stored in plain text here — this is a throwaway local
 * mock for development only, NOT secure. Real security comes back with Firebase.
 *
 * ── HOW TO SWAP BACK TO FIREBASE FOR DEPLOY ──────────────────────────────
 * Every component reads auth through `useAuth()`, so this is the only file to
 * change. Replace the localStorage logic below with the Firebase calls:
 *   login  -> signInWithEmailAndPassword(auth, email, password)
 *   signup -> createUserWithEmailAndPassword(...) + updateProfile(...)
 *   logout -> signOut(auth)
 *   effect -> onAuthStateChanged(auth, setUser)
 * ─────────────────────────────────────────────────────────────────────────
 */

const SESSION_KEY = "mm_user";
const ACCOUNTS_KEY = "mm_accounts";
const profileImageKey = (uid) => `mm_profileImage_${uid}`;

const AuthContext = createContext(null);

const displayNameFromEmail = (email) => {
  const handle = email.split("@")[0] || "user";
  return handle.charAt(0).toUpperCase() + handle.slice(1);
};

const readAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
};

const writeAccounts = (accounts) =>
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

// A user object never carries the password around.
const toSessionUser = ({ email, displayName, uid, createdAt }) => ({
  uid,
  email,
  displayName,
  createdAt,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [avatar, setAvatar] = useState(null);
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) {
      setAvatar(null);
      return;
    }
    let image = null;
    try {
      image = localStorage.getItem(profileImageKey(uid));
    } catch {
      // The account initial works even when browser storage is unavailable.
    }
    setAvatar({ uid, image });
  }, [uid]);

  const updateProfileImage = (image) => {
    if (!uid) return;
    if (image) localStorage.setItem(profileImageKey(uid), image);
    else localStorage.removeItem(profileImageKey(uid));
    setAvatar((current) => current?.uid === uid ? { uid, image } : current);
  };

  // Restore session on load (stands in for onAuthStateChanged).
  // sessionStorage wins so a "not remembered" login is used before a stale
  // remembered one — though in practice only one will be present.
  useEffect(() => {
    try {
      const saved =
        sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    }
    setLoading(false);
  }, []);

  // Write the session to the chosen storage and clear the other one.
  const persistSession = (nextUser, remember = true) => {
    setUser(nextUser);
    if (!nextUser) {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const value = JSON.stringify(nextUser);
    if (remember) {
      localStorage.setItem(SESSION_KEY, value);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, value);
      localStorage.removeItem(SESSION_KEY);
    }
  };

  const login = async (email, password, remember = true) => {
    const key = email.trim().toLowerCase();
    const account = readAccounts()[key];
    if (!account) {
      throw new Error("No account found for that email. Please sign up first.");
    }
    if (account.password !== password) {
      throw new Error("Incorrect password. Please try again.");
    }
    const sessionUser = toSessionUser(account);
    persistSession(sessionUser, remember);
    return sessionUser;
  };

  const signup = async (email, password, name, remember = true) => {
    const key = email.trim().toLowerCase();
    if (!key) throw new Error("Please enter a valid email.");

    const accounts = readAccounts();
    if (accounts[key]) {
      throw new Error("An account with that email already exists. Please sign in.");
    }

    const account = {
      uid: key,
      email: email.trim(),
      password,
      displayName: name?.trim() || displayNameFromEmail(email),
      createdAt: Date.now(),
    };
    accounts[key] = account;
    writeAccounts(accounts);

    const sessionUser = toSessionUser(account);
    persistSession(sessionUser, remember);
    return sessionUser;
  };

  const logout = async () => {
    persistSession(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      signup,
      logout,
      profileImage: avatar?.uid === uid ? avatar?.image ?? null : null,
      updateProfileImage,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
  return ctx;
};
