const express = require('express');
const { Expo } = require('expo-server-sdk');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const expo = new Expo();

// ✅ CORS configuration untuk development
app.use(cors({
  origin: '*', // Izinkan semua origin untuk development
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());

// Store device tokens (production: pakai database!)
let deviceTokens = [];

console.log('');
console.log('='.repeat(50));
console.log('🔥 FCM BACKEND SERVER');
console.log('='.repeat(50));
console.log('');

// 📝 Endpoint: Register device token
app.post('/register-token', (req, res) => {
  const { token } = req.body;
  
  console.log('📝 Register token request:', token);
  
  if (!token) {
    console.log('❌ Token is missing');
    return res.status(400).json({ 
      success: false, 
      message: 'Token is required' 
    });
  }
  
  if (!Expo.isExpoPushToken(token)) {
    console.log('❌ Invalid token format');
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid Expo push token' 
    });
  }
  
  if (!deviceTokens.includes(token)) {
    deviceTokens.push(token);
    console.log('✅ New token registered');
    console.log('📊 Total registered devices:', deviceTokens.length);
  } else {
    console.log('ℹ️ Token already registered');
  }
  
  res.json({ 
    success: true, 
    message: 'Token registered successfully',
    totalTokens: deviceTokens.length
  });
});

// 📬 Endpoint: Kirim notifikasi TUGAS BARU
app.post('/send-tugas', async (req, res) => {
  const { title, message } = req.body;
  
  console.log('');
  console.log('📝 SENDING TUGAS NOTIFICATION');
  console.log('Title:', title);
  console.log('Message:', message);
  console.log('Recipients:', deviceTokens.length);
  
  if (deviceTokens.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No registered devices. Please register a token first.'
    });
  }
  
  const notifications = deviceTokens.map(token => ({
    to: token,
    sound: 'default',
    title: title || '📝 Tugas Baru dari Dosen',
    body: message || 'Anda memiliki tugas baru yang harus dikerjakan!',
    data: { 
      type: 'tugas',
      message: message || 'Tugas baru',
      timestamp: new Date().toISOString()
    },
    priority: 'high',
    channelId: 'default',
  }));
  
  try {
    const chunks = expo.chunkPushNotifications(notifications);
    const tickets = [];
    
    for (let chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
      console.log('✅ Chunk sent:', ticketChunk.length);
    }
    
    console.log('✅ All notifications sent successfully');
    console.log('📊 Total tickets:', tickets.length);
    console.log('');
    
    res.json({ 
      success: true, 
      message: 'Notifications sent',
      tickets: tickets.length
    });
  } catch (error) {
    console.error('❌ Error sending notifications:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// 💬 Endpoint: Kirim notifikasi PESAN BARU
app.post('/send-pesan', async (req, res) => {
  const { title, message } = req.body;
  
  console.log('');
  console.log('💬 SENDING PESAN NOTIFICATION');
  console.log('Title:', title);
  console.log('Message:', message);
  
  if (deviceTokens.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No registered devices. Please register a token first.'
    });
  }
  
  const notifications = deviceTokens.map(token => ({
    to: token,
    sound: 'default',
    title: title || '💬 Pesan Baru dari Dosen',
    body: message || 'Anda memiliki pesan baru dari dosen!',
    data: { 
      type: 'pesan',
      message: message || 'Pesan baru',
      timestamp: new Date().toISOString()
    },
    priority: 'high',
    channelId: 'default',
  }));
  
  try {
    const chunks = expo.chunkPushNotifications(notifications);
    const tickets = [];
    
    for (let chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }
    
    console.log('✅ Pesan notifications sent');
    console.log('');
    
    res.json({ 
      success: true, 
      message: 'Notifications sent',
      tickets: tickets.length
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// 📚 Endpoint: Kirim notifikasi AKADEMIK
app.post('/send-akademik', async (req, res) => {
  const { title, message } = req.body;
  
  console.log('');
  console.log('📚 SENDING AKADEMIK NOTIFICATION');
  console.log('Title:', title);
  console.log('Message:', message);
  
  if (deviceTokens.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No registered devices. Please register a token first.'
    });
  }
  
  const notifications = deviceTokens.map(token => ({
    to: token,
    sound: 'default',
    title: title || '📚 Pengumuman Akademik',
    body: message || 'Ada pengumuman penting dari bagian akademik!',
    data: { 
      type: 'akademik',
      message: message || 'Pengumuman',
      timestamp: new Date().toISOString()
    },
    priority: 'high',
    channelId: 'default',
  }));
  
  try {
    const chunks = expo.chunkPushNotifications(notifications);
    const tickets = [];
    
    for (let chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }
    
    console.log('✅ Akademik notifications sent');
    console.log('');
    
    res.json({ 
      success: true, 
      message: 'Notifications sent',
      tickets: tickets.length
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// 📊 Endpoint: Status
app.get('/status', (req, res) => {
  res.json({
    success: true,
    server: 'FCM Backend Running',
    registeredDevices: deviceTokens.length,
    tokens: deviceTokens
  });
});

// 🏠 Home
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>FCM Backend</title>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        h1 { color: #2563EB; }
        .status { background: #DBEAFE; padding: 15px; border-radius: 8px; margin: 20px 0; }
        ul { line-height: 2; }
        .count { font-weight: bold; color: #16A34A; }
        .warning { background: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0; color: #92400E; }
      </style>
    </head>
    <body>
      <h1>🔔 FCM Push Notification Server</h1>
      <div class="status">
        <p>✅ Server is running!</p>
        <p>Registered devices: <span class="count">${deviceTokens.length}</span></p>
      </div>
      ${deviceTokens.length === 0 ? '<div class="warning">⚠️ No devices registered yet. Please register a token first!</div>' : ''}
      <h3>Available Endpoints:</h3>
      <ul>
        <li><strong>POST</strong> /register-token - Register device token</li>
        <li><strong>POST</strong> /send-tugas - Send tugas notification</li>
        <li><strong>POST</strong> /send-pesan - Send pesan notification</li>
        <li><strong>POST</strong> /send-akademik - Send akademik notification</li>
        <li><strong>GET</strong> /status - Check server status</li>
      </ul>
      <h3>Test the API:</h3>
      <p>Open <a href="/test.html">test.html</a> to test notifications</p>
    </body>
    </html>
  `);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('✅ Server started successfully');
  console.log(`🌐 Running on: http://localhost:${PORT}`);
  console.log(`🌐 Also accessible via: http://0.0.0.0:${PORT}`);
  console.log('');
  console.log('Ready to receive requests! 🚀');
  console.log('');
  console.log('💡 Tips:');
  console.log('- Make sure your app can reach this server');
  console.log('- Check if port 3000 is not blocked by firewall');
  console.log('- For Android emulator, use: http://10.0.2.2:3000');
  console.log('- For iOS simulator on Mac, use: http://localhost:3000');
  console.log('- For physical device, use your computer IP address');
  console.log('');
});