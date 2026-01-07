import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Task = {
  id: string;
  title: string;
  createdAt: string;
};

const STORAGE_KEY = 'TASKS_DATA';

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  
  // State untuk modal edit
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editText, setEditText] = useState('');

  // 🔹 LOAD DATA dari AsyncStorage saat app pertama kali dibuka
  useEffect(() => {
    loadTasks();
  }, []);

  // 📖 READ - Load semua tasks dari AsyncStorage
  const loadTasks = async () => {
    try {
      console.log('📖 Loading tasks dari AsyncStorage...');
      setLoading(true);
      
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (data) {
        const parsed = JSON.parse(data);
        setTasks(parsed);
        console.log('✅ Berhasil load', parsed.length, 'tasks');
      } else {
        console.log('ℹ️ Belum ada data di AsyncStorage');
      }
    } catch (error) {
      console.error('❌ Error loading tasks:', error);
      Alert.alert('Error', 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  // 💾 SAVE - Simpan tasks ke AsyncStorage
  const saveTasks = async (newTasks: Task[]) => {
    try {
      console.log('💾 Menyimpan', newTasks.length, 'tasks ke AsyncStorage...');
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
      setTasks(newTasks);
      
      console.log('✅ Data berhasil disimpan');
    } catch (error) {
      console.error('❌ Error saving tasks:', error);
      Alert.alert('Error', 'Gagal menyimpan data');
    }
  };

  // ➕ CREATE - Tambah task baru
  const addTask = async () => {
    if (!text.trim()) {
      Alert.alert('Peringatan', 'Tugas tidak boleh kosong!');
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title: text.trim(),
      createdAt: new Date().toISOString(),
    };

    console.log('➕ CREATE - Menambah task baru:', newTask.title);

    const newTasks = [...tasks, newTask];
    await saveTasks(newTasks);
    setText('');
    
    Alert.alert('Berhasil!', 'Tugas berhasil ditambahkan');
  };

  // 🗑️ DELETE - Hapus langsung (tanpa Alert konfirmasi)
const deleteTask = async (id: string, title: string) => {
  console.log('🗑️ Menghapus task:', title);
  
  try {
    const filtered = tasks.filter((t) => t.id !== id);
    await saveTasks(filtered);
    
    console.log('✅ Task berhasil dihapus');
    Alert.alert('Berhasil!', `"${title}" telah dihapus`);
  } catch (error) {
    console.error('❌ Error:', error);
    Alert.alert('Error', 'Gagal menghapus tugas');
  }
};

  // ✏️ UPDATE - Buka modal edit
  const openEditModal = (task: Task) => {
    console.log('✏️ UPDATE - Membuka edit untuk:', task.title);
    
    setEditingTask(task);
    setEditText(task.title);
    setModalVisible(true);
  };

  // 💾 UPDATE - Simpan perubahan
  const saveEdit = async () => {
    if (!editingTask || !editText.trim()) {
      Alert.alert('Peringatan', 'Tugas tidak boleh kosong!');
      return;
    }

    console.log('💾 UPDATE - Menyimpan perubahan...');
    console.log('  Dari:', editingTask.title);
    console.log('  Ke:', editText.trim());

    const updated = tasks.map((t) =>
      t.id === editingTask.id 
        ? { ...t, title: editText.trim() } 
        : t
    );

    await saveTasks(updated);
    closeEditModal();
    
    Alert.alert('Berhasil!', 'Tugas berhasil diperbarui');
  };

  // ❌ Tutup modal
  const closeEditModal = () => {
    setModalVisible(false);
    setEditingTask(null);
    setEditText('');
  };

  // 🔄 RESET - Hapus semua data (untuk testing)
  const resetAllData = () => {
    Alert.alert(
      '⚠️ Reset Semua Data',
      'Yakin ingin menghapus SEMUA tugas?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            console.log('🔄 RESET - Menghapus semua data');
            await AsyncStorage.removeItem(STORAGE_KEY);
            setTasks([]);
            Alert.alert('Berhasil!', 'Semua data telah dihapus');
          },
        },
      ]
    );
  };

  // Loading indicator
  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📝 DAFTAR TUGAS</Text>
      <Text style={styles.subtitle}>Level 1: CRUD + AsyncStorage</Text>
      
      {/* INFO & COUNTER */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📊 Status Data</Text>
        <Text style={styles.infoText}>
          Total Tugas: <Text style={styles.infoBold}>{tasks.length}</Text>
        </Text>
        <Text style={styles.infoText}>
          Storage: <Text style={styles.infoBold}>AsyncStorage</Text>
        </Text>
      </View>

      {/* TOMBOL RESET (untuk testing) */}
      <Pressable style={styles.resetBtn} onPress={resetAllData}>
        <Text style={styles.resetBtnText}>🔄 Reset Semua Data (Testing)</Text>
      </Pressable>

      {/* INPUT TAMBAH */}
      <View style={styles.inputRow}>
        <TextInput
          placeholder="Tambah tugas baru..."
          value={text}
          onChangeText={setText}
          style={styles.input}
          onSubmitEditing={addTask}
        />
        <Pressable style={styles.addBtn} onPress={addTask}>
          <Text style={styles.btnText}>➕</Text>
        </Pressable>
      </View>

      {/* LIST TUGAS dengan FlatList */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        extraData={tasks} // Penting untuk re-render
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>Belum ada tugas</Text>
            <Text style={styles.emptySubtext}>
              Tambahkan tugas pertama kamu!
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.taskNumber}>{index + 1}</Text>
                <View style={styles.taskInfo}>
                  <Text style={styles.taskText}>{item.title}</Text>
                  <Text style={styles.taskDate}>
                    📅 {new Date(item.createdAt).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            </View>

            {/* TOMBOL UPDATE & DELETE */}
            <View style={styles.actions}>
              <Pressable
                style={styles.editBtn}
                onPress={() => openEditModal(item)}
              >
                <Text style={styles.editBtnText}>✏️ Edit</Text>
              </Pressable>

           <Pressable
  style={styles.deleteBtn}
  onPress={() => deleteTask(item.id, item.title)}  // Langsung panggil
>
  <Text style={styles.deleteBtnText}>🗑️ Hapus</Text>
</Pressable>
            </View>
          </View>
        )}
      />

      {/* MODAL untuk UPDATE */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>✏️ Edit Tugas</Text>

            {editingTask && (
              <View style={styles.editInfo}>
                <Text style={styles.editInfoLabel}>Tugas saat ini:</Text>
                <Text style={styles.editInfoText}>"{editingTask.title}"</Text>
              </View>
            )}

            <TextInput
              value={editText}
              onChangeText={setEditText}
              style={styles.modalInput}
              placeholder="Tulis judul baru..."
              autoFocus
              onSubmitEditing={saveEdit}
            />

            <View style={styles.modalButtons}>
              <Pressable style={styles.saveBtn} onPress={saveEdit}>
                <Text style={styles.saveBtnText}>💾 Simpan Perubahan</Text>
              </Pressable>

              <Pressable style={styles.cancelBtn} onPress={closeEditModal}>
                <Text style={styles.cancelBtnText}>❌ Batal</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F9FAFB',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: 10,
    textAlign: 'center',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#DBEAFE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E40AF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1E40AF',
    marginBottom: 4,
  },
  infoBold: {
    fontWeight: 'bold',
  },
  resetBtn: {
    backgroundColor: '#DC2626',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  resetBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 14,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  addBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderRadius: 10,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 24,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  taskNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
    marginRight: 12,
    marginTop: 2,
    minWidth: 30,
  },
  taskInfo: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: 6,
  },
  taskDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  editBtn: {
    flex: 1,
    backgroundColor: '#F59E0B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  empty: {
    padding: 60,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  
  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    color: '#1F2937',
  },
  editInfo: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  editInfoLabel: {
    fontSize: 12,
    color: '#92400E',
    marginBottom: 4,
  },
  editInfoText: {
    fontSize: 14,
    color: '#78350F',
    fontWeight: '600',
  },
  modalInput: {
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#F9FAFB',
  },
  modalButtons: {
    gap: 10,
  },
  saveBtn: {
    backgroundColor: '#16A34A',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelBtn: {
    backgroundColor: '#6B7280',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
