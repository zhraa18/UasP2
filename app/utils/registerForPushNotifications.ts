import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const TOKEN_KEY = 'expo_push_token';

export async function registerForPushNotificationsAsync() {
  const savedToken = await AsyncStorage.getItem(TOKEN_KEY);
  if (savedToken) {
    console.log('♻️ TOKEN DARI STORAGE:', savedToken);
    return savedToken;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    throw new Error('Project ID tidak ditemukan');
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    if (req.status !== 'granted') {
      throw new Error('Permission ditolak');
    }
  }

  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  await AsyncStorage.setItem(TOKEN_KEY, token.data);

  console.log('🔥 TOKEN BARU:', token.data);
  return token.data;
}
