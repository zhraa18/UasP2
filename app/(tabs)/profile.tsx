import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useUser } from '../../context/UserContext'; // Sesuaikan path!
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { userData, updateUserData, updatePhoto, logout } = useUser();

  // Local state untuk editing
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(userData);
  const [loading, setLoading] = useState(false);

  // Sync editData dengan userData
  useEffect(() => {
    setEditData(userData);
  }, [userData]);

  // 📷 AMBIL FOTO dari Galeri
  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Izin Ditolak', 'Kami butuh izin galeri!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        await updatePhoto(result.assets[0].uri);
        Alert.alert('Berhasil!', 'Foto profil berhasil diperbarui');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Gagal mengambil foto');
    }
  };

  // 📸 AMBIL FOTO dari Kamera
  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Info', 'Kamera tidak support di web. Gunakan HP!');
      return;
    }

    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Izin Ditolak', 'Kami butuh izin kamera!');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        await updatePhoto(result.assets[0].uri);
        Alert.alert('Berhasil!', 'Foto profil berhasil diperbarui');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Gagal mengambil foto');
    }
  };

  // 💾 SAVE Data
  const handleSave = async () => {
    try {
      setLoading(true);
      await updateUserData(editData);
      setIsEditing(false);
      Alert.alert('Berhasil!', 'Data berhasil diperbarui');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  // ❌ CANCEL Edit
  const handleCancel = () => {
    setEditData(userData);
    setIsEditing(false);
  };

 // 🚪 LOGOUT
  const handleLogout = () => {
    Alert.alert(
      '🚪 Logout',
      'Yakin ingin keluar dari aplikasi?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('🚪 Starting logout...');
              
              // 1. Clear context
              await logout();
              
              // 2. Clear AsyncStorage
              await AsyncStorage.multiRemove([
                'isLogin',
                'USER_DATA',
                'PROFILE_IMAGE_URI',
              ]);
              
              // 3. IMPORTANT: Set isLogin to false
              await AsyncStorage.setItem('isLogin', 'false');
              
              console.log('✅ Logout complete - waiting for redirect...');
              
              // Alert will show, then root layout will auto-redirect
              Alert.alert('Berhasil', 'Anda telah logout');
              
            } catch (error) {
              console.error('❌ Error logout:', error);
              Alert.alert('Error', 'Gagal logout');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>👤 PROFILE</Text>

      {/* FOTO PROFIL */}
      <View style={styles.photoSection}>
        {userData.photoUri ? (
          <Image source={{ uri: userData.photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>👤</Text>
          </View>
        )}

        <View style={styles.photoButtons}>
          <Pressable style={styles.photoBtnSmall} onPress={takePhoto}>
            <Text style={styles.photoBtnText}>📷</Text>
          </Pressable>
          <Pressable style={styles.photoBtnSmall} onPress={pickImage}>
            <Text style={styles.photoBtnText}>🖼️</Text>
          </Pressable>
        </View>
      </View>

      {/* DATA FORM */}
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>📋 Biodata</Text>
          {!isEditing && (
            <Pressable
              style={styles.editBtn}
              onPress={() => setIsEditing(true)}
            >
              <Text style={styles.editBtnText}>✏️ Edit</Text>
            </Pressable>
          )}
        </View>

        {/* Nama */}
        <Text style={styles.inputLabel}>Nama</Text>
        <TextInput
          style={[styles.input, !isEditing && styles.inputDisabled]}
          value={editData.nama}
          onChangeText={(text) => setEditData({ ...editData, nama: text })}
          editable={isEditing}
        />

        {/* NIM */}
        <Text style={styles.inputLabel}>NIM</Text>
        <TextInput
          style={[styles.input, !isEditing && styles.inputDisabled]}
          value={editData.nim}
          onChangeText={(text) => setEditData({ ...editData, nim: text })}
          editable={isEditing}
        />

        {/* Prodi */}
        <Text style={styles.inputLabel}>Program Studi</Text>
        <TextInput
          style={[styles.input, !isEditing && styles.inputDisabled]}
          value={editData.prodi}
          onChangeText={(text) => setEditData({ ...editData, prodi: text })}
          editable={isEditing}
        />

        {/* Alamat */}
        <Text style={styles.inputLabel}>Alamat</Text>
        <TextInput
          style={[styles.input, !isEditing && styles.inputDisabled]}
          value={editData.alamat}
          onChangeText={(text) => setEditData({ ...editData, alamat: text })}
          editable={isEditing}
          multiline
        />

        {/* SAVE/CANCEL Buttons */}
        {isEditing && (
          <View style={styles.actionButtons}>
            <Pressable style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelBtnText}>❌ Batal</Text>
            </Pressable>
            <Pressable
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.saveBtnText}>💾 Simpan</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* LOGOUT BUTTON */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </Pressable>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1F2937',
    marginTop: 10,
    marginBottom: 20,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#2563EB',
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  avatarPlaceholderText: {
    fontSize: 50,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoBtnSmall: {
    backgroundColor: '#2563EB',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoBtnText: {
    fontSize: 24,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  editBtn: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editBtnText: {
    color: '#2563EB',
    fontWeight: '600',
    fontSize: 14,
  },
  inputLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#fff',
  },
  inputDisabled: {
    backgroundColor: '#F9FAFB',
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#6B7280',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#16A34A',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  logoutBtn: {
    backgroundColor: '#DC2626',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});