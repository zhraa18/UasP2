import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Alert,
} from 'react-native';
import { database } from '../../constants/firebaseConfig';
import { ref, onValue, off } from 'firebase/database';

// Types
type MataKuliah = {
  kode: string;
  nama: string;
  sks: number;
  nilai: string;
  bobot: number;
};

type SemesterData = {
  semester: string;
  ip: number;
  matakuliah: { [key: string]: MataKuliah };
};

type KhsData = {
  [semesterKey: string]: SemesterData;
};

export default function KhsScreen() {
  const [khsData, setKhsData] = useState<KhsData>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<string | null>(null);

  // 🔥 FETCH DATA dari Firebase (dengan real-time listener)
  useEffect(() => {
    console.log('🔥 Setting up Firebase listener...');
    
    // Reference ke path 'khs/2024' di Firebase
    const khsRef = ref(database, 'khs/2024');
    
    // Real-time listener
    const unsubscribe = onValue(
      khsRef,
      (snapshot) => {
        console.log('📡 Data received from Firebase');
        
        if (snapshot.exists()) {
          const data = snapshot.val();
          console.log('✅ Data:', data);
          
          setKhsData(data);
          setLastUpdate(new Date());
          
          // Set semester pertama sebagai default
          if (!selectedSemester && Object.keys(data).length > 0) {
            setSelectedSemester(Object.keys(data)[0]);
          }
        } else {
          console.log('⚠️ No data available');
          Alert.alert('Info', 'Tidak ada data KHS di Firebase');
        }
        
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('❌ Firebase error:', error);
        Alert.alert('Error', 'Gagal mengambil data dari Firebase: ' + error.message);
        setLoading(false);
        setRefreshing(false);
      }
    );

    // Cleanup: Remove listener saat component unmount
    return () => {
      console.log('🔌 Removing Firebase listener');
      off(khsRef);
    };
  }, []);

  // 🔄 Manual refresh
  const handleRefresh = () => {
    console.log('🔄 Manual refresh...');
    setRefreshing(true);
    // Data akan auto-refresh karena listener aktif
    setTimeout(() => setRefreshing(false), 1000);
  };

  // 🎨 Render loading
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Memuat data KHS...</Text>
      </View>
    );
  }

  // 🎨 Render empty state
  if (Object.keys(khsData).length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyIcon}>📚</Text>
        <Text style={styles.emptyText}>Tidak ada data KHS</Text>
        <Pressable style={styles.retryBtn} onPress={handleRefresh}>
          <Text style={styles.retryText}>🔄 Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  const currentSemester = selectedSemester ? khsData[selectedSemester] : null;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.title}>📚 KARTU HASIL STUDI</Text>
      <Text style={styles.subtitle}>Level 9: Firebase Realtime Database</Text>

      {/* STATUS CARD */}
      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>🔥 Status:</Text>
          <Text style={styles.statusConnected}>✅ Terhubung</Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>⏰ Update Terakhir:</Text>
          <Text style={styles.statusValue}>
            {lastUpdate ? lastUpdate.toLocaleTimeString('id-ID') : '-'}
          </Text>
        </View>
        <Text style={styles.statusInfo}>
          💡 Data akan otomatis ter-refresh jika ada perubahan di Firebase!
        </Text>
      </View>

      {/* SEMESTER SELECTOR */}
      <View style={styles.semesterSelector}>
        <Text style={styles.selectorTitle}>Pilih Semester:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.keys(khsData).map((semesterKey) => (
            <Pressable
              key={semesterKey}
              style={[
                styles.semesterBtn,
                selectedSemester === semesterKey && styles.semesterBtnActive,
              ]}
              onPress={() => setSelectedSemester(semesterKey)}
            >
              <Text
                style={[
                  styles.semesterBtnText,
                  selectedSemester === semesterKey && styles.semesterBtnTextActive,
                ]}
              >
                {khsData[semesterKey].semester}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* IP CARD */}
      {currentSemester && (
        <>
          <View style={styles.ipCard}>
            <Text style={styles.ipLabel}>Indeks Prestasi (IP)</Text>
            <Text style={styles.ipValue}>{currentSemester.ip.toFixed(2)}</Text>
            <Text style={styles.ipSemester}>{currentSemester.semester}</Text>
          </View>

          {/* MATA KULIAH LIST */}
          <View style={styles.mkSection}>
            <Text style={styles.mkTitle}>📖 Daftar Mata Kuliah</Text>
            
            {Object.entries(currentSemester.matakuliah).map(([key, mk]) => (
              <View key={key} style={styles.mkCard}>
                <View style={styles.mkHeader}>
                  <View style={styles.mkTitleContainer}>
                    <Text style={styles.mkKode}>{mk.kode}</Text>
                    <Text style={styles.mkNama}>{mk.nama}</Text>
                  </View>
                  <View style={styles.nilaiContainer}>
                    <Text style={styles.nilaiText}>{mk.nilai}</Text>
                  </View>
                </View>
                
                <View style={styles.mkDetails}>
                  <View style={styles.mkDetailItem}>
                    <Text style={styles.mkDetailLabel}>SKS:</Text>
                    <Text style={styles.mkDetailValue}>{mk.sks}</Text>
                  </View>
                  <View style={styles.mkDetailItem}>
                    <Text style={styles.mkDetailLabel}>Bobot:</Text>
                    <Text style={styles.mkDetailValue}>{mk.bobot.toFixed(1)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* SUMMARY */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>📊 Ringkasan</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Mata Kuliah:</Text>
              <Text style={styles.summaryValue}>
                {Object.keys(currentSemester.matakuliah).length} MK
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total SKS:</Text>
              <Text style={styles.summaryValue}>
                {Object.values(currentSemester.matakuliah).reduce(
                  (sum, mk) => sum + mk.sks,
                  0
                )}{' '}
                SKS
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>IP Semester:</Text>
              <Text style={[styles.summaryValue, styles.summaryIP]}>
                {currentSemester.ip.toFixed(2)}
              </Text>
            </View>
          </View>
        </>
      )}

      {/* INFO CARD */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ Cara Kerja Real-time:</Text>
        <Text style={styles.infoText}>
          1. Data diambil dari Firebase Realtime Database{'\n'}
          2. Listener aktif untuk mendeteksi perubahan{'\n'}
          3. Jika data di Firebase berubah, UI otomatis ter-update{'\n'}
          4. Tidak perlu refresh manual!{'\n'}
          5. Coba edit data di Firebase Console, lihat perubahan langsung!
        </Text>
      </View>

      {/* TEST BUTTON */}
      <Pressable
        style={styles.testBtn}
        onPress={() => {
          Alert.alert(
            '🧪 Test Real-time',
            'Buka Firebase Console, edit nilai di database, lalu lihat perubahan di app ini!',
            [{ text: 'OK' }]
          );
        }}
      >
        <Text style={styles.testBtnText}>🧪 Cara Test Real-time</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 20,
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 20,
  },
  retryBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  statusCard: {
    backgroundColor: '#DBEAFE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#1E40AF',
    fontWeight: '600',
  },
  statusConnected: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: 'bold',
  },
  statusValue: {
    fontSize: 14,
    color: '#1E40AF',
    fontWeight: 'bold',
  },
  statusInfo: {
    fontSize: 12,
    color: '#1E40AF',
    marginTop: 8,
    fontStyle: 'italic',
  },
  semesterSelector: {
    marginBottom: 20,
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  semesterBtn: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  semesterBtnActive: {
    backgroundColor: '#2563EB',
  },
  semesterBtnText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
  },
  semesterBtnTextActive: {
    color: '#fff',
  },
  ipCard: {
    backgroundColor: '#10B981',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  ipLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 8,
  },
  ipValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  ipSemester: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  mkSection: {
    marginBottom: 20,
  },
  mkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  mkCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  mkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mkTitleContainer: {
    flex: 1,
  },
  mkKode: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  mkNama: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  nilaiContainer: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  nilaiText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  mkDetails: {
    flexDirection: 'row',
    gap: 24,
  },
  mkDetailItem: {
    flexDirection: 'row',
    gap: 8,
  },
  mkDetailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  mkDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  summaryCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#78350F',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#78350F',
  },
  summaryIP: {
    fontSize: 18,
    color: '#16A34A',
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
  testBtn: {
    backgroundColor: '#7C3AED',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  testBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});