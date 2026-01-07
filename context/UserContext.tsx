import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserData = {
  nama: string;
  nim: string;
  prodi: string;
  alamat: string;
  photoUri: string | null;
};

type UserContextType = {
  userData: UserData;
  updateUserData: (data: Partial<UserData>) => Promise<void>;
  updatePhoto: (uri: string) => Promise<void>;
  loadUserData: () => Promise<void>;
  logout: () => Promise<void>;
};

const defaultUserData: UserData = {
  nama: 'Nama Mahasiswa',
  nim: '123456789',
  prodi: 'Teknik Informatika',
  alamat: 'Bandung, Jawa Barat',
  photoUri: null,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER_DATA: 'USER_DATA',
  PROFILE_PHOTO: 'PROFILE_IMAGE_URI',
  IS_LOGIN: 'isLogin', // ✅ Tambahkan ini
};

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState<UserData>(defaultUserData);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      console.log('📖 Loading user data...');

      const storedData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (storedData) {
        const parsed = JSON.parse(storedData);
        setUserData((prev) => ({ ...prev, ...parsed }));
      }

      const photoUri = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE_PHOTO);
      if (photoUri) {
        setUserData((prev) => ({ ...prev, photoUri }));
      }

      console.log('✅ User data loaded');
    } catch (error) {
      console.error('❌ Error loading user data:', error);
    }
  };

  const updateUserData = async (newData: Partial<UserData>) => {
    try {
      console.log('💾 Updating user data...');

      const updated = { ...userData, ...newData };
      setUserData(updated);

      const { photoUri, ...dataToSave } = updated;
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(dataToSave));

      console.log('✅ User data updated');
    } catch (error) {
      console.error('❌ Error updating user data:', error);
    }
  };

  const updatePhoto = async (uri: string) => {
    try {
      console.log('📷 Updating photo...');

      setUserData((prev) => ({ ...prev, photoUri: uri }));
      await AsyncStorage.setItem(STORAGE_KEYS.PROFILE_PHOTO, uri);

      console.log('✅ Photo updated');
    } catch (error) {
      console.error('❌ Error updating photo:', error);
    }
  };

  // ✅ LOGOUT - Clear data & set isLogin = false
  const logout = async () => {
    try {
      console.log('🚪 Logging out...');

      // Clear semua data
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.PROFILE_PHOTO,
        STORAGE_KEYS.IS_LOGIN, // ✅ Clear isLogin
      ]);

      setUserData(defaultUserData);

      console.log('✅ Logged out successfully');
    } catch (error) {
      console.error('❌ Error logging out:', error);
      throw error;
    }
  };

  return (
    <UserContext.Provider
      value={{
        userData,
        updateUserData,
        updatePhoto,
        loadUserData,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}