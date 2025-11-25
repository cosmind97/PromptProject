import React, { createContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile,
  updateEmail,        // <-- NOU
  updatePassword,     // <-- NOU
  reauthenticateWithCredential, // <-- NOU: Pentru securitate
  EmailAuthProvider   // <-- NOU: Pentru a crea credențialele de re-autentificare
} from 'firebase/auth';
import { auth } from '../firebaseConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=256`;

      await updateProfile(newUser, {
        displayName: name,
        photoURL: avatarUrl
      });

      setUser({ ...newUser, displayName: name, photoURL: avatarUrl });
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (name) => {
    setIsLoading(true);
    try {
      if (!auth.currentUser) throw new Error("Nu ești autentificat.");
      const newAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=256`;

      await updateProfile(auth.currentUser, {
        displayName: name,
        photoURL: newAvatarUrl
      });
      setUser({ ...auth.currentUser, displayName: name, photoURL: newAvatarUrl });
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // --- 1. SCHIMBARE EMAIL (Necesită Parola Veche) ---
  const changeEmail = async (currentPassword, newEmail) => {
    setIsLoading(true);
    try {
      if (!auth.currentUser) throw new Error("Nu ești autentificat.");
      
      // Pasul A: Re-autentificare
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Pasul B: Actualizare Email
      await updateEmail(auth.currentUser, newEmail);
      
      // Actualizăm starea locală
      setUser({ ...auth.currentUser, email: newEmail });

    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // --- 2. SCHIMBARE PAROLĂ (Necesită Parola Veche) ---
  const changePassword = async (currentPassword, newPassword) => {
    setIsLoading(true);
    try {
      if (!auth.currentUser) throw new Error("Nu ești autentificat.");

      // Pasul A: Re-autentificare
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Pasul B: Actualizare Parolă
      await updatePassword(auth.currentUser, newPassword);

    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, isLoading, login, register, logout, updateUser, 
      changeEmail, changePassword // Exportăm noile funcții
    }}>
      {children}
    </AuthContext.Provider>
  );
};