import { useRouter } from 'expo-router';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { useUser } from '../../context/UserContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen() {
  const router = useRouter();
  const { userData } = useUser();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const menuItems = [
    {
      icon: '📝',
      title: 'Tugas',
      subtitle: 'Kelola tugas kuliah',
      route: '/(tabs)/tasks',
      color: '#F97316',
    },
    {
      icon: '📚',
      title: 'KHS',
      subtitle: 'Kartu Hasil Studi',
      route: '/(tabs)/KhsScreen',
      color: '#8B5CF6',
    },
    {
      icon: '🔔',
      title: 'Notifikasi',
      subtitle: 'Pengumuman penting',
      route: '/(tabs)/NotificatinScreen',
      color: '#3B82F6',
    },
    {
      icon: '📬',
      title: 'FCM Push',
      subtitle: 'Push notifications',
      route: '/(tabs)/FcmScreen',
      color: '#10B981',
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <LinearGradient
        colors={['#F97316', '#FB923C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>{getGreeting()} 👋</Text>
            <Text style={styles.userName}>{userData.nama}</Text>
            <Text style={styles.userNim}>NIM: {userData.nim}</Text>
          </View>

          <Pressable
            style={styles.profilePhotoContainer}
            onPress={() => router.push('/(tabs)/profile')}
          >
            {userData.photoUri ? (
              <Image source={{ uri: userData.photoUri }} style={styles.profilePhoto} />
            ) : (
              <View style={styles.profilePhotoPlaceholder}>
                <Text style={styles.profilePhotoIcon}>👤</Text>
              </View>
            )}
          </Pressable>
        </View>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>
        {/* STATS */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#FFF7ED' }]}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statValue}>3.75</Text>
            <Text style={styles.statLabel}>IPK</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Tugas</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
            <Text style={styles.statIcon}>📚</Text>
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Mata Kuliah</Text>
          </View>
        </View>

        {/* BIODATA */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 Biodata Mahasiswa</Text>
            <Pressable
              style={styles.editButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.biodataCard}>
            <View style={styles.biodataRow}>
              <View style={styles.biodataIconContainer}>
                <Text style={styles.biodataIcon}>👤</Text>
              </View>
              <View style={styles.biodataContent}>
                <Text style={styles.biodataLabel}>Nama Lengkap</Text>
                <Text style={styles.biodataValue}>{userData.nama}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.biodataRow}>
              <View style={styles.biodataIconContainer}>
                <Text style={styles.biodataIcon}>🎓</Text>
              </View>
              <View style={styles.biodataContent}>
                <Text style={styles.biodataLabel}>NIM</Text>
                <Text style={styles.biodataValue}>{userData.nim}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.biodataRow}>
              <View style={styles.biodataIconContainer}>
                <Text style={styles.biodataIcon}>📖</Text>
              </View>
              <View style={styles.biodataContent}>
                <Text style={styles.biodataLabel}>Program Studi</Text>
                <Text style={styles.biodataValue}>{userData.prodi}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.biodataRow}>
              <View style={styles.biodataIconContainer}>
                <Text style={styles.biodataIcon}>📍</Text>
              </View>
              <View style={styles.biodataContent}>
                <Text style={styles.biodataLabel}>Alamat</Text>
                <Text style={styles.biodataValue}>{userData.alamat}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* MENU */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Menu Utama</Text>

          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={styles.menuCard}
                onPress={() => router.push(item.route)}
              >
                <View
                  style={[
                    styles.menuIconContainer,
                    { backgroundColor: `${item.color}15` },
                  ]}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* QUICK ACCESS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Akses Cepat</Text>

          <Pressable
            style={styles.quickAccessCard}
            onPress={() => router.push('/(tabs)/post')}
          >
            <View style={styles.quickAccessLeft}>
              <View style={styles.quickAccessIcon}>
                <Text style={styles.quickAccessIconText}>📄</Text>
              </View>
              <View>
                <Text style={styles.quickAccessTitle}>Data Post</Text>
                <Text style={styles.quickAccessSubtitle}>Lihat data dari API</Text>
              </View>
            </View>
            <Text style={styles.quickAccessArrow}>→</Text>
          </Pressable>

          <Pressable
            style={styles.quickAccessCard}
            onPress={() => router.push('/(tabs)/form')}
          >
            <View style={styles.quickAccessLeft}>
              <View style={styles.quickAccessIcon}>
                <Text style={styles.quickAccessIconText}>📝</Text>
              </View>
              <View>
                <Text style={styles.quickAccessTitle}>Form Biodata</Text>
                <Text style={styles.quickAccessSubtitle}>Update informasi</Text>
              </View>
            </View>
            <Text style={styles.quickAccessArrow}>→</Text>
          </Pressable>
        </View>

        {/* INFO */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerIcon}>💡</Text>
          <View style={styles.infoBannerContent}>
            <Text style={styles.infoBannerTitle}>Tips</Text>
            <Text style={styles.infoBannerText}>
              Jangan lupa cek notifikasi untuk update terbaru dari kampus!
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingSection: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userNim: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  profilePhotoContainer: {
    position: 'relative',
  },
  profilePhoto: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profilePhotoPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profilePhotoIcon: {
    fontSize: 30,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  editBadgeText: {
    fontSize: 10,
  },
  content: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  editButton: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F97316',
  },
  editButtonText: {
    color: '#F97316',
    fontSize: 13,
    fontWeight: '600',
  },
  biodataCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  biodataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  biodataIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  biodataIcon: {
    fontSize: 20,
  },
  biodataContent: {
    flex: 1,
  },
  biodataLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  biodataValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  menuIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuIcon: {
    fontSize: 32,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
  },
  menuSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
  },
  quickAccessCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  quickAccessLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  quickAccessIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quickAccessIconText: {
    fontSize: 24,
  },
  quickAccessTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  quickAccessSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  quickAccessArrow: {
    fontSize: 24,
    color: '#F97316',
    fontWeight: 'bold',
  },
  infoBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  infoBannerIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoBannerContent: {
    flex: 1,
  },
  infoBannerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C2410C',
    marginBottom: 4,
  },
  infoBannerText: {
    fontSize: 13,
    color: '#9A3412',
    lineHeight: 18,
  },
});
