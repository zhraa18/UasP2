import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEY_TASKS = 'TASKS_DATA';
const STORAGE_KEY_NOTIF_ENABLED = 'NOTIFICATION_ENABLED';


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,  // ← TAMBAHKAN INI
    shouldShowList: true,    // ← TAMBAHKAN INI
  }),
});

type NotificationData = {
  uncompletedTasks: number;
  newMessages: number;
  academicInfo: string;
};

export default function NotificationScreen() {
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifData, setNotifData] = useState<NotificationData>({
    uncompletedTasks: 0,
    newMessages: 0,
    academicInfo: '',
  });

  useEffect(() => {
    checkNotificationSettings();
    loadNotificationData();
    
    // Setup notification listeners
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('🔔 Notification received:', notification);
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notification tapped:', response);
    });

    return () => {
      subscription.remove();
      responseSubscription.remove();
    };
  }, []);

  // 🔍 Check notification settings
  const checkNotificationSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem(STORAGE_KEY_NOTIF_ENABLED);
      setNotifEnabled(enabled === 'true');
      
      console.log('🔔 Notification enabled:', enabled === 'true');
    } catch (error) {
      console.error('Error checking settings:', error);
    }
  };

  // 📖 Load data dari AsyncStorage
  const loadNotificationData = async () => {
    try {
      console.log('📖 Loading notification data...');
      
      // Load tasks
      const tasksData = await AsyncStorage.getItem(STORAGE_KEY_TASKS);
      const tasks = tasksData ? JSON.parse(tasksData) : [];
      
      // Dummy data untuk pesan dan info akademik
      const dummyMessages = Math.floor(Math.random() * 10);
      const academicInfos = [
        'Pengumuman: UAS dimulai minggu depan',
        'Reminder: Batas pengumpulan tugas besok',
        'Info: Libur semester tanggal 20-30',
        'Penting: Perubahan jadwal kuliah',
      ];
      const randomInfo = academicInfos[Math.floor(Math.random() * academicInfos.length)];
      
      setNotifData({
        uncompletedTasks: tasks.length,
        newMessages: dummyMessages,
        academicInfo: randomInfo,
      });
      
      console.log('✅ Data loaded:', { tasks: tasks.length, messages: dummyMessages });
    } catch (error) {
      console.error('❌ Error loading data:', error);
    }
  };

  // 🔐 Request notification permission
  const requestPermission = async () => {
    try {
      console.log('🔐 Requesting notification permission...');
      
      if (Platform.OS === 'web') {
        Alert.alert('Info', 'Notifikasi di web terbatas. Test di HP untuk hasil terbaik!');
      }

      if (!Device.isDevice) {
        Alert.alert('Error', 'Notifikasi hanya jalan di device fisik, bukan emulator');
        return false;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin notifikasi');
        return false;
      }
      
      console.log('✅ Permission granted');
      return true;
    } catch (error) {
      console.error('❌ Error requesting permission:', error);
      Alert.alert('Error', 'Gagal meminta izin notifikasi');
      return false;
    }
  };

  // 🔔 Toggle notification
  const toggleNotification = async () => {
    const newState = !notifEnabled;
    
    if (newState) {
      // Enable notification
      const hasPermission = await requestPermission();
      if (!hasPermission) return;
    }
    
    await AsyncStorage.setItem(STORAGE_KEY_NOTIF_ENABLED, newState.toString());
    setNotifEnabled(newState);
    
    Alert.alert(
      'Berhasil',
      newState ? 'Notifikasi diaktifkan!' : 'Notifikasi dinonaktifkan'
    );
  };

  // 📝 Send notification: Tugas belum dikerjakan
  const sendTaskNotification = async () => {
    if (!notifEnabled) {
      Alert.alert('Info', 'Aktifkan notifikasi terlebih dahulu!');
      return;
    }

    try {
      setLoading(true);
      await loadNotificationData(); // Refresh data
      
      console.log('📝 Sending task notification...');
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📝 Reminder Tugas',
          body: `Kamu punya ${notifData.uncompletedTasks} tugas yang belum dikerjakan!`,
          data: { type: 'task', count: notifData.uncompletedTasks },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Show immediately
      });
      
      console.log('✅ Task notification sent');
      Alert.alert('Berhasil', 'Notifikasi tugas terkirim!');
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Gagal mengirim notifikasi');
    } finally {
      setLoading(false);
    }
  };

  // 💬 Send notification: Pesan baru
  const sendMessageNotification = async () => {
    if (!notifEnabled) {
      Alert.alert('Info', 'Aktifkan notifikasi terlebih dahulu!');
      return;
    }

    try {
      setLoading(true);
      await loadNotificationData();
      
      console.log('💬 Sending message notification...');
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💬 Pesan Baru',
          body: `Kamu punya ${notifData.newMessages} pesan baru yang belum dibaca!`,
          data: { type: 'message', count: notifData.newMessages },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null,
      });
      
      console.log('✅ Message notification sent');
      Alert.alert('Berhasil', 'Notifikasi pesan terkirim!');
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Gagal mengirim notifikasi');
    } finally {
      setLoading(false);
    }
  };

  // 📚 Send notification: Info akademik
  const sendAcademicNotification = async () => {
    if (!notifEnabled) {
      Alert.alert('Info', 'Aktifkan notifikasi terlebih dahulu!');
      return;
    }

    try {
      setLoading(true);
      await loadNotificationData();
      
      console.log('📚 Sending academic notification...');
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📚 Info Akademik',
          body: notifData.academicInfo,
          data: { type: 'academic', info: notifData.academicInfo },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null,
      });
      
      console.log('✅ Academic notification sent');
      Alert.alert('Berhasil', 'Notifikasi akademik terkirim!');
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Gagal mengirim notifikasi');
    } finally {
      setLoading(false);
    }
  };

  // ⏰ Schedule notification (untuk nanti)
  const scheduleDelayedNotification = async () => {
    if (!notifEnabled) {
      Alert.alert('Info', 'Aktifkan notifikasi terlebih dahulu!');
      return;
    }

    try {
      console.log('⏰ Scheduling notification...');
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Notifikasi Terjadwal',
          body: 'Ini notifikasi yang dijadwalkan 10 detik yang lalu!',
          data: { type: 'scheduled' },
          sound: true,
        },
       trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,  // ← TAMBAHKAN INI
          seconds: 10,
          repeats: false,  // ← TAMBAHKAN INI (optional, tapi bagus)
        }
      });
      
      Alert.alert('Berhasil', 'Notifikasi dijadwalkan! Akan muncul dalam 10 detik.');
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Gagal menjadwalkan notifikasi');
    }
  };

  // 🗑️ Cancel all notifications
  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      Alert.alert('Berhasil', 'Semua notifikasi terjadwal dibatalkan');
    } catch (error) {
      console.error('❌ Error:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔔 NOTIFIKASI</Text>
      <Text style={styles.subtitle}>Level 8: Local Notification</Text>

      {/* STATUS CARD */}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>📊 Status Notifikasi</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Notifikasi:</Text>
          <Text style={[styles.statusValue, notifEnabled ? styles.enabled : styles.disabled]}>
            {notifEnabled ? '✅ Aktif' : '❌ Nonaktif'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Platform:</Text>
          <Text style={styles.statusValue}>{Platform.OS.toUpperCase()}</Text>
        </View>
      </View>

      {/* TOGGLE BUTTON */}
      <Pressable
        style={[styles.toggleBtn, notifEnabled ? styles.toggleActive : styles.toggleInactive]}
        onPress={toggleNotification}
        disabled={loading}
      >
        <Text style={styles.toggleText}>
          {notifEnabled ? '🔕 Nonaktifkan Notifikasi' : '🔔 Aktifkan Notifikasi'}
        </Text>
      </Pressable>

      {/* DATA CARD */}
      <View style={styles.dataCard}>
        <Text style={styles.dataTitle}>📊 Data dari AsyncStorage</Text>
        <View style={styles.dataRow}>
          <Text style={styles.dataIcon}>📝</Text>
          <Text style={styles.dataText}>Tugas belum dikerjakan: {notifData.uncompletedTasks}</Text>
        </View>
        <View style={styles.dataRow}>
          <Text style={styles.dataIcon}>💬</Text>
          <Text style={styles.dataText}>Pesan baru: {notifData.newMessages}</Text>
        </View>
        <View style={styles.dataRow}>
          <Text style={styles.dataIcon}>📚</Text>
          <Text style={styles.dataText}>{notifData.academicInfo}</Text>
        </View>
        
        <Pressable style={styles.refreshBtn} onPress={loadNotificationData}>
          <Text style={styles.refreshText}>🔄 Refresh Data</Text>
        </Pressable>
      </View>

      {/* NOTIFICATION BUTTONS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Kirim Notifikasi</Text>

        <Pressable
          style={[styles.notifBtn, styles.btnTask]}
          onPress={sendTaskNotification}
          disabled={loading || !notifEnabled}
        >
          <Text style={styles.notifBtnText}>📝 Notifikasi Tugas</Text>
          <Text style={styles.notifBtnSub}>
            Reminder tugas belum dikerjakan
          </Text>
        </Pressable>

        <Pressable
          style={[styles.notifBtn, styles.btnMessage]}
          onPress={sendMessageNotification}
          disabled={loading || !notifEnabled}
        >
          <Text style={styles.notifBtnText}>💬 Notifikasi Pesan</Text>
          <Text style={styles.notifBtnSub}>
            Pesan baru yang belum dibaca
          </Text>
        </Pressable>

        <Pressable
          style={[styles.notifBtn, styles.btnAcademic]}
          onPress={sendAcademicNotification}
          disabled={loading || !notifEnabled}
        >
          <Text style={styles.notifBtnText}>📚 Notifikasi Akademik</Text>
          <Text style={styles.notifBtnSub}>
            Informasi akademik penting
          </Text>
        </Pressable>
      </View>

      {/* ADVANCED FEATURES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Fitur Lanjutan</Text>

        <Pressable
          style={[styles.advancedBtn, styles.btnSchedule]}
          onPress={scheduleDelayedNotification}
          disabled={loading || !notifEnabled}
        >
          <Text style={styles.advancedText}>⏰ Jadwalkan Notifikasi (10 detik)</Text>
        </Pressable>

        <Pressable
          style={[styles.advancedBtn, styles.btnCancel]}
          onPress={cancelAllNotifications}
          disabled={loading}
        >
          <Text style={styles.advancedText}>🗑️ Batalkan Semua Notifikasi</Text>
        </Pressable>
      </View>

      {/* INFO */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ Cara Kerja:</Text>
        <Text style={styles.infoText}>
          1. Aktifkan notifikasi dengan toggle di atas{'\n'}
          2. Data diambil dari AsyncStorage (tasks){'\n'}
          3. Klik tombol untuk kirim notifikasi{'\n'}
          4. Notifikasi muncul di status bar{'\n'}
          5. Test di HP fisik untuk hasil terbaik!
        </Text>
      </View>

      {Platform.OS === 'web' && (
        <View style={styles.warningCard}>
          <Text style={styles.warningText}>
            ⚠️ Testing di WEB{'\n'}
            Notifikasi di web terbatas. Gunakan Expo Go di HP!
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F9FAFB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1F2937',
    marginTop: 10,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  statusCard: {
    backgroundColor: '#DBEAFE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E40AF',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#1E40AF',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  enabled: {
    color: '#16A34A',
  },
  disabled: {
    color: '#DC2626',
  },
  toggleBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  toggleActive: {
    backgroundColor: '#DC2626',
  },
  toggleInactive: {
    backgroundColor: '#16A34A',
  },
  toggleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dataCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 12,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dataIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  dataText: {
    fontSize: 14,
    color: '#78350F',
    flex: 1,
  },
  refreshBtn: {
    backgroundColor: '#F59E0B',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  refreshText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  notifBtn: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  btnTask: {
    backgroundColor: '#2563EB',
  },
  btnMessage: {
    backgroundColor: '#16A34A',
  },
  btnAcademic: {
    backgroundColor: '#7C3AED',
  },
  notifBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  notifBtnSub: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.9,
  },
  advancedBtn: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnSchedule: {
    backgroundColor: '#F59E0B',
  },
  btnCancel: {
    backgroundColor: '#6B7280',
  },
  advancedText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  infoCard: {
    backgroundColor: '#E0E7FF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3730A3',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#4338CA',
    lineHeight: 18,
  },
  warningCard: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  warningText: {
    color: '#DC2626',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 13,
    lineHeight: 20,
  },
});