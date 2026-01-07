import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useContext } from 'react';
import { BiodataContext } from '../../context/BiodataContext';
import { ThemeContext } from '../../context/ThemeContext';

export default function AboutScreen() {
  const router = useRouter();
  const { biodata } = useContext(BiodataContext);
  const { colors, theme, toggleTheme } = useContext(ThemeContext);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>📊 Hasil Form</Text>
        
        {/* Theme Toggle */}
        <Pressable style={styles.themeButton} onPress={toggleTheme}>
          <Text style={styles.themeIcon}>{theme === 'light' ? '🌙' : '☀️'}</Text>
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Level 3: Data dari BiodataContext
        </Text>

        {biodata.nama ? (
          <>
            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Nama:</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>{biodata.nama}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>NIM:</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>{biodata.nim}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Prodi:</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>{biodata.prodi}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Alamat:</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>
                {biodata.alamat || '-'}
              </Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Status Aktif:</Text>
              <Text style={[styles.resultValue, { color: biodata.isActive ? '#10B981' : '#DC2626' }]}>
                {biodata.isActive ? '✅ Aktif' : '❌ Tidak Aktif'}
              </Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Setuju S&K:</Text>
              <Text style={[styles.resultValue, { color: biodata.agree ? '#10B981' : '#DC2626' }]}>
                {biodata.agree ? '✅ Ya' : '❌ Tidak'}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Belum ada data.{'\n'}Silakan isi form terlebih dahulu.
            </Text>
          </View>
        )}
      </View>

      <Pressable 
        style={[styles.button, { backgroundColor: colors.primary }]} 
        onPress={() => router.push('/(tabs)/form')}
      >
        <Text style={styles.buttonText}>📝 Kembali ke Form</Text>
      </Pressable>

      {/* INFO */}
      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.infoTitle, { color: colors.text }]}>✅ Level 3 Complete!</Text>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          ✓ Form dengan text input{'\n'}
          ✓ Switch & Checkbox{'\n'}
          ✓ State management (Context){'\n'}
          ✓ Data sharing antar screen{'\n'}
          ✓ Light/Dark theme toggle
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  themeButton: {
    backgroundColor: '#F97316',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeIcon: { fontSize: 24 },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  subtitle: { fontSize: 14, marginBottom: 20, textAlign: 'center' },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultLabel: { fontSize: 14, fontWeight: '600' },
  resultValue: { fontSize: 14 },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  infoCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  infoTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  infoText: { fontSize: 13, lineHeight: 20 },
});