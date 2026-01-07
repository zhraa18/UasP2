import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { registerForPushNotificationsAsync } from '../utils/registerForPushNotifications';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// 🔧 GANTI INI SESUAI SETUP ANDA:
// - Android Emulator: http://10.0.2.2:3000
// - iOS Simulator: http://localhost:3000
// - Physical Device: http://YOUR_COMPUTER_IP:3000 (e.g., http://192.168.1.100:3000)
const BACKEND_URL = 'http://192.168.0.111:3000'; // Default untuk Android Emulator

export default function FcmScreen() {
  const [expoPushToken, setExpoPushToken] = useState<string>('');
  const [notification, setNotification] = useState<any>(null);
  const [isRegistered, setIsRegistered] = useState<boolean>(false);

  const notificationListener = useRef<any>(null);
  const responseListener = useRef<any>(null);

  // 🎯 Auto-register token saat pertama kali buka
  useEffect(() => {
    registerForPushNotificationsAsync()
      .then(token => {
        if (token) {
          setExpoPushToken(token);
          console.log('✅ TOKEN SET:', token);
          // Auto-register ke backend
          registerTokenToBackend(token);
        }
      })
      .catch(err => {
        console.log('❌ ERROR:', err.message);
        Alert.alert('Error', 'Gagal mendapatkan token: ' + err.message);
      });

    // Listener untuk notif yang diterima
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('🔔 Notification received:', notification);
      setNotification(notification);
    });

    // Listener untuk notif yang di-tap
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notification tapped:', response);
      const data = response.notification.request.content.data;
      Alert.alert(
        'Notifikasi Dibuka',
        `Tipe: ${data.type}\nPesan: ${data.message}`
      );
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  // 📤 Fungsi register token ke backend
  const registerTokenToBackend = async (token: string) => {
    try {
      console.log('📤 Registering token to backend:', BACKEND_URL);
      const response = await fetch(`${BACKEND_URL}/register-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();
      
      if (data.success) {
        setIsRegistered(true);
        console.log('✅ Token registered to backend!');
        Alert.alert(
          '✅ Berhasil!',
          `Token berhasil diregister ke backend!\nTotal devices: ${data.totalTokens}`
        );
      } else {
        console.log('❌ Backend rejected token:', data.message);
        Alert.alert('Error', 'Backend menolak token: ' + data.message);
      }
    } catch (error: any) {
      console.error('❌ Failed to register token:', error);
      Alert.alert(
        '❌ Koneksi Gagal',
        `Tidak bisa connect ke backend!\n\nBackend URL: ${BACKEND_URL}\n\nError: ${error.message}\n\nPastikan:\n1. Backend sudah running (node server.js)\n2. URL backend sudah benar\n3. Firewall tidak memblokir`
      );
    }
  };

  const copyToken = () => {
    if (expoPushToken) {
      Alert.alert(
        '📋 Device Token',
        expoPushToken,
        [
          { text: 'OK' },
          {
            text: 'Copy Log',
            onPress: () => console.log('Token:', expoPushToken),
          },
        ]
      );
    } else {
      Alert.alert('Error', 'Token belum tersedia');
    }
  };

  const sendTestNotification = async () => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Tidak Didukung',
        'Local notification hanya bisa diuji di Android / iOS'
      );
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🧪 Test Notification',
        body: 'Ini test local notification!',
        data: { type: 'test' },
      },
      trigger: null,
    });
  };

  // 🔄 Manual re-register token
  const manualRegisterToken = () => {
    if (!expoPushToken) {
      Alert.alert('Error', 'Token belum tersedia');
      return;
    }
    registerTokenToBackend(expoPushToken);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔔 PUSH NOTIFICATIONS</Text>
      <Text style={styles.subtitle}>Level 10: FCM (Expo Push Service)</Text>

      {/* STATUS */}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>📊 Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Platform:</Text>
          <Text style={styles.statusValue}>{Platform.OS.toUpperCase()}</Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Device:</Text>
          <Text style={styles.statusValue}>
            {Device.isDevice ? '✅ Physical' : '❌ Emulator'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Token:</Text>
          <Text style={[styles.statusValue, expoPushToken ? styles.success : styles.error]}>
            {expoPushToken ? '✅ Ready' : '❌ Not Ready'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Backend:</Text>
          <Text style={[styles.statusValue, isRegistered ? styles.success : styles.error]}>
            {isRegistered ? '✅ Registered' : '❌ Not Registered'}
          </Text>
        </View>
      </View>

      {/* DEVICE TOKEN */}
      <View style={styles.tokenCard}>
        <Text style={styles.tokenTitle}>📱 Device Token</Text>
        <Text style={styles.tokenInfo}>
          Copy token ini untuk kirim notif dari backend!
        </Text>
        
        {expoPushToken ? (
          <>
            <View style={styles.tokenBox}>
              <Text style={styles.tokenText} numberOfLines={3}>
                {expoPushToken}
              </Text>
            </View>
            <Pressable style={styles.copyBtn} onPress={copyToken}>
              <Text style={styles.copyBtnText}>📋 Lihat/Copy Token</Text>
            </Pressable>
            {!isRegistered && (
              <Pressable style={styles.retryBtn} onPress={manualRegisterToken}>
                <Text style={styles.retryBtnText}>🔄 Retry Register ke Backend</Text>
              </Pressable>
            )}
          </>
        ) : (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>⏳ Mengambil token...</Text>
          </View>
        )}
      </View>

      {/* BACKEND INFO */}
      <View style={styles.backendCard}>
        <Text style={styles.backendTitle}>🌐 Backend Configuration</Text>
        <Text style={styles.backendUrl}>{BACKEND_URL}</Text>
        <Text style={styles.backendHint}>
          💡 Jika gagal connect, pastikan:{'\n'}
          • Backend sudah running (node server.js){'\n'}
          • URL backend sesuai dengan setup Anda{'\n'}
          • Firewall tidak memblokir port 3000
        </Text>
      </View>

      {/* TEST BUTTON */}
      <Pressable style={styles.testBtn} onPress={sendTestNotification}>
        <Text style={styles.testBtnText}>🧪 Test Local Notification</Text>
      </Pressable>

      {/* NOTIFICATION TYPES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📬 Tipe Notifikasi (dari Backend)</Text>

        <View style={styles.notifCard}>
          <Text style={styles.notifIcon}>📝</Text>
          <View style={styles.notifContent}>
            <Text style={styles.notifTitle}>Tugas Baru dari Dosen</Text>
            <Text style={styles.notifDesc}>
              Notifikasi ketika dosen menambahkan tugas
            </Text>
          </View>
        </View>

        <View style={styles.notifCard}>
          <Text style={styles.notifIcon}>💬</Text>
          <View style={styles.notifContent}>
            <Text style={styles.notifTitle}>Pesan Baru dari Dosen</Text>
            <Text style={styles.notifDesc}>
              Notifikasi ketika dosen mengirim pesan
            </Text>
          </View>
        </View>

        <View style={styles.notifCard}>
          <Text style={styles.notifIcon}>📚</Text>
          <View style={styles.notifContent}>
            <Text style={styles.notifTitle}>Pengumuman Akademik</Text>
            <Text style={styles.notifDesc}>
              Notifikasi dari bagian akademik
            </Text>
          </View>
        </View>
      </View>

      {/* LAST NOTIFICATION */}
      {notification && (
        <View style={styles.lastNotifCard}>
          <Text style={styles.lastNotifTitle}>🔔 Notifikasi Terakhir:</Text>
          <Text style={styles.lastNotifText}>
            {notification.request.content.title}
          </Text>
          <Text style={styles.lastNotifBody}>
            {notification.request.content.body}
          </Text>
        </View>
      )}

      {/* INFO */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>💡 Cara Kerja:</Text>
        <Text style={styles.infoText}>
          1. Token otomatis diambil saat buka screen{'\n'}
          2. Token otomatis diregister ke backend{'\n'}
          3. Buka test.html di browser{'\n'}
          4. Paste token dan klik register{'\n'}
          5. Kirim notif dari test.html{'\n'}
          6. Notif akan muncul di HP! 🎉
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 20 },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: '#1F2937', marginTop: 10, marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 20 },
  statusCard: { backgroundColor: '#DBEAFE', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 2, borderColor: '#2563EB' },
  statusTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E40AF', marginBottom: 12 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  statusLabel: { fontSize: 14, color: '#1E40AF' },
  statusValue: { fontSize: 14, fontWeight: 'bold', color: '#1E40AF' },
  success: { color: '#16A34A' },
  error: { color: '#DC2626' },
  tokenCard: { backgroundColor: '#FEF3C7', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FDE68A' },
  tokenTitle: { fontSize: 16, fontWeight: 'bold', color: '#92400E', marginBottom: 8 },
  tokenInfo: { fontSize: 12, color: '#78350F', marginBottom: 12, lineHeight: 18 },
  tokenBox: { backgroundColor: '#FFFBEB', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#FDE68A' },
  tokenText: { fontSize: 11, color: '#78350F', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  loadingBox: { padding: 20, alignItems: 'center' },
  loadingText: { fontSize: 14, color: '#78350F' },
  copyBtn: { backgroundColor: '#F59E0B', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  copyBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  retryBtn: { backgroundColor: '#DC2626', padding: 12, borderRadius: 8, alignItems: 'center' },
  retryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  backendCard: { backgroundColor: '#E0E7FF', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#C7D2FE' },
  backendTitle: { fontSize: 14, fontWeight: 'bold', color: '#3730A3', marginBottom: 8 },
  backendUrl: { fontSize: 13, color: '#4338CA', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', marginBottom: 8, padding: 8, backgroundColor: '#EEF2FF', borderRadius: 6 },
  backendHint: { fontSize: 11, color: '#4338CA', lineHeight: 16 },
  testBtn: { backgroundColor: '#7C3AED', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
  testBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 12 },
  notifCard: { backgroundColor: '#fff', flexDirection: 'row', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center' },
  notifIcon: { fontSize: 32, marginRight: 16 },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
  notifDesc: { fontSize: 12, color: '#6B7280', lineHeight: 16 },
  lastNotifCard: { backgroundColor: '#DCFCE7', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  lastNotifTitle: { fontSize: 14, fontWeight: 'bold', color: '#166534', marginBottom: 8 },
  lastNotifText: { fontSize: 15, fontWeight: '600', color: '#15803D', marginBottom: 4 },
  lastNotifBody: { fontSize: 13, color: '#166534' },
  infoCard: { backgroundColor: '#E0E7FF', padding: 16, borderRadius: 10, marginBottom: 16 },
  infoTitle: { fontSize: 14, fontWeight: 'bold', color: '#3730A3', marginBottom: 8 },
  infoText: { fontSize: 12, color: '#4338CA', lineHeight: 18 },
});