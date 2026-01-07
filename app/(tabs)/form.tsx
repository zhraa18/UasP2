import { View, Text, TextInput, StyleSheet, Switch, Pressable, ScrollView } from 'react-native';
import Checkbox from 'expo-checkbox';
import { useContext, useState } from 'react';
import { BiodataContext } from '../../context/BiodataContext';
import { ThemeContext } from '../../context/ThemeContext';
import { useRouter } from 'expo-router';

export default function FormScreen() {
  const { setBiodata } = useContext(BiodataContext);
  const { colors, theme, toggleTheme } = useContext(ThemeContext);
  const router = useRouter();

  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState('');
  const [alamat, setAlamat] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [agree, setAgree] = useState(false);

  const submitHandler = () => {
    if (!nama || !nim || !prodi) {
      alert('Nama, NIM, dan Prodi wajib diisi!');
      return;
    }

    if (!agree) {
      alert('Anda harus menyetujui syarat & ketentuan!');
      return;
    }

    // Save to context
    setBiodata({
      nama,
      nim,
      prodi,
      alamat,
      isActive,
      agree,
    });

    alert('Data berhasil disimpan!');
    
    // Navigate to result screen
    router.push('/(tabs)/about');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>📝 Form Biodata</Text>
        
        {/* Theme Toggle */}
        <Pressable style={styles.themeButton} onPress={toggleTheme}>
          <Text style={styles.themeIcon}>{theme === 'light' ? '🌙' : '☀️'}</Text>
          <Text style={[styles.themeText, { color: colors.text }]}>
            {theme === 'light' ? 'Dark' : 'Light'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Level 3: State Management & Theme
        </Text>

        {/* TEXT INPUTS */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Nama Lengkap *</Text>
          <TextInput
            placeholder="Masukkan nama"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { 
              backgroundColor: colors.background, 
              color: colors.text,
              borderColor: colors.border 
            }]}
            value={nama}
            onChangeText={setNama}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>NIM *</Text>
          <TextInput
            placeholder="Masukkan NIM"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { 
              backgroundColor: colors.background, 
              color: colors.text,
              borderColor: colors.border 
            }]}
            value={nim}
            onChangeText={setNim}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Program Studi *</Text>
          <TextInput
            placeholder="Masukkan prodi"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { 
              backgroundColor: colors.background, 
              color: colors.text,
              borderColor: colors.border 
            }]}
            value={prodi}
            onChangeText={setProdi}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Alamat</Text>
          <TextInput
            placeholder="Masukkan alamat"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, styles.textArea, { 
              backgroundColor: colors.background, 
              color: colors.text,
              borderColor: colors.border 
            }]}
            value={alamat}
            onChangeText={setAlamat}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* SWITCH */}
        <View style={[styles.row, { borderColor: colors.border }]}>
          <View style={styles.rowContent}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Status Mahasiswa Aktif</Text>
            <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
              Toggle untuk mengaktifkan status
            </Text>
          </View>
          <Switch 
            value={isActive} 
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isActive ? '#FFFFFF' : '#F3F4F6'}
          />
        </View>

        {/* CHECKBOX */}
        <View style={[styles.row, { borderColor: colors.border }]}>
          <Checkbox 
            value={agree} 
            onValueChange={setAgree}
            color={agree ? colors.primary : colors.border}
          />
          <View style={styles.checkboxContent}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Saya setuju dengan syarat & ketentuan *
            </Text>
            <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
              Centang untuk melanjutkan
            </Text>
          </View>
        </View>

        {/* SUBMIT BUTTON */}
        <Pressable 
          style={[styles.button, { backgroundColor: colors.primary }]} 
          onPress={submitHandler}
        >
          <Text style={styles.buttonText}>💾 Simpan & Lihat Hasil</Text>
        </Pressable>
      </View>

      {/* INFO */}
      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.infoTitle, { color: colors.text }]}>ℹ️ Informasi</Text>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          • Field dengan tanda (*) wajib diisi{'\n'}
          • Data akan disimpan di Context{'\n'}
          • Hasil akan tampil di screen "About"{'\n'}
          • Toggle theme di kanan atas
        </Text>
      </View>

      <View style={{ height: 40 }} />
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F97316',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  themeIcon: { fontSize: 18 },
  themeText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  subtitle: { fontSize: 14, marginBottom: 20, textAlign: 'center' },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    fontSize: 15,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  rowDesc: { fontSize: 12 },
  checkboxContent: { flex: 1, marginLeft: 12 },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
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