import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProvider } from '../context/UserContext';
import { BiodataProvider } from '../context/BiodataContext';
import { ThemeProvider } from '../context/ThemeContext';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export default function RootLayout() {
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  // ✅ Check login status on mount
  useEffect(() => {
    checkLoginStatus();
  }, []);

  // ✅ Poll login status every 500ms (to detect logout faster)
  useEffect(() => {
    const interval = setInterval(() => {
      checkLoginStatus();
    }, 500); // ← Lebih cepat dari 1 detik

    return () => clearInterval(interval);
  }, []);

  const checkLoginStatus = async () => {
    try {
      const value = await AsyncStorage.getItem('isLogin');
      const loginStatus = value === 'true';
      
      // Only update if status changed
      if (loginStatus !== isLogin) {
        console.log('📊 Login status changed:', loginStatus);
        setIsLogin(loginStatus);
      }
    } catch (error) {
      console.error('❌ Error checking login:', error);
      setIsLogin(false);
    }
  };

  // ✅ Loading screen
  if (isLogin === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  // ✅ FIXED: Conditional rendering based on login status
  return (
    <ThemeProvider>
      <BiodataProvider>
        <UserProvider>
          <Stack screenOptions={{ headerShown: false }}>
            {!isLogin ? (
              // ✅ Not logged in → Show ONLY login screen
              <Stack.Screen name="login" />
            ) : (
              // ✅ Logged in → Show ONLY tabs
              <Stack.Screen name="(tabs)" />
            )}
          </Stack>
        </UserProvider>
      </BiodataProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
});