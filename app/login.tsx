import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DUMMY_USERS } from '../constants/dummyUser';

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Validasi input
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Username dan password harus diisi!');
      return;
    }

    setLoading(true);

    // Simulasi delay (biar kayak real API)
    setTimeout(async () => {
      try {
        // ✅ Cari user di DUMMY_USERS berdasarkan NIM
        const user = DUMMY_USERS.find(
          (u) => u.nim === username.trim() && u.password === password.trim()
        );

        if (user) {
          console.log('✅ Login successful');
          console.log('User data:', user);

          // Save login state
          await AsyncStorage.setItem('isLogin', 'true');

          // Save user data ke AsyncStorage
          await AsyncStorage.setItem(
            'USER_DATA',
            JSON.stringify({
              nama: user.name,
              nim: user.nim,
              prodi: 'Teknik Informatika', // Default prodi
              alamat: 'Bandung, Jawa Barat', // Default alamat
            })
          );

          console.log('✅ Data saved to AsyncStorage');

          // ✅ Navigate ke tabs (TANPA reload!)
          router.replace('/(tabs)');

          // Show success message
          setTimeout(() => {
            Alert.alert('Selamat Datang!', `Halo, ${user.name}!`);
          }, 500);
        } else {
          // User tidak ditemukan
          Alert.alert(
            'Login Gagal',
            'NIM atau password salah!\n\nHint:\nNIM: 232505020\nPassword: 123456'
          );
        }
      } catch (error) {
        console.error('❌ Error during login:', error);
        Alert.alert('Error', 'Terjadi kesalahan saat login');
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* LOGO / ICON */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>🎓</Text>
          </View>
          <Text style={styles.appName}>Student Portal</Text>
          <Text style={styles.appTagline}>Sistem Informasi Mahasiswa</Text>
        </View>

        {/* LOGIN FORM */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>🔐 Login</Text>

          {/* NIM (Username) */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>NIM</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan NIM"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Login Button */}
          <Pressable
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginBtnText}>
              {loading ? '⏳ Loading...' : '🚀 Login'}
            </Text>
          </Pressable>
        
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 Student Portal</Text>
          <Text style={styles.footerSubtext}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    fontSize: 50,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  appTagline: {
    fontSize: 14,
    color: '#6B7280',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  inputIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  input: {
    flex: 1,
    padding: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  loginBtn: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  hintCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  hintTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 8,
  },
  hintText: {
    fontSize: 13,
    color: '#78350F',
    marginBottom: 2,
  },
  hintDivider: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center',
    marginVertical: 6,
    fontStyle: 'italic',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
  },
});