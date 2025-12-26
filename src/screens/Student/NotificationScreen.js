import React, { useState, useEffect } from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import { Text, Card, ActivityIndicator, Snackbar } from 'react-native-paper';
import { getDocs, collection, orderBy, query, where, onSnapshot, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { firestore } from '../../../firebaseConfig';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function NotificationScreen() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ visible: false, message: '', error: false });
  const { user } = useAuth();
  const [readMap, setReadMap] = useState({});

  useEffect(() => {
    if (!user) return;
    let unsub = null;
    const fetchClassesAndListen = async () => {
      setLoading(true);
      try {
        // Lấy danh sách classCode mà học sinh đang học
        const qClass = query(collection(firestore, 'classes'), where('students', 'array-contains', user.email));
        const classSnap = await getDocs(qClass);
        const codes = classSnap.docs.map(doc => doc.data().code);
        // Lắng nghe thông báo
        const qNoti = query(collection(firestore, 'notifications'), orderBy('createdAt', 'desc'));
        unsub = onSnapshot(qNoti, async (querySnapshot) => {
          const allNoti = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          // Lọc thông báo phù hợp
          const filtered = allNoti.filter(noti =>
            noti.target === 'all' ||
            (noti.target === 'class' && codes.includes(noti.classCode))
          );
          setNotifications(filtered);
          // Lấy trạng thái đã đọc
          const readQ = query(collection(firestore, 'user_notifications'), where('userId', '==', user.uid));
          const readSnap = await getDocs(readQ);
          const map = {};
          readSnap.docs.forEach(docu => {
            map[docu.data().notificationId] = true;
          });
          setReadMap(map);
          setLoading(false);
        }, (error) => {
          setSnackbar({ visible: true, message: 'Không thể tải thông báo: ' + error.message, error: true });
          setLoading(false);
        });
      } catch (error) {
        setSnackbar({ visible: true, message: 'Không thể tải lớp: ' + error.message, error: true });
        setLoading(false);
      }
    };
    fetchClassesAndListen();
    return () => { if (unsub) unsub(); };
  }, [user]);

  const handleMarkRead = async (notificationId) => {
    if (!user) return;
    try {
      await setDoc(doc(firestore, 'user_notifications', `${user.uid}_${notificationId}`), {
        userId: user.uid,
        notificationId,
        read: true,
        readAt: new Date(),
      });
      setReadMap(prev => ({ ...prev, [notificationId]: true }));
    } catch {}
  };

  const handleDeleteAllRead = async () => {
    if (!user) return;
    try {
      const readQ = query(collection(firestore, 'user_notifications'), where('userId', '==', user.uid));
      const readSnap = await getDocs(readQ);
      const batch = [];
      readSnap.docs.forEach(docu => {
        batch.push(deleteDoc(doc(firestore, 'user_notifications', docu.id)));
      });
      await Promise.all(batch);
      setReadMap({});
      setSnackbar({ visible: true, message: 'Đã xóa tất cả trạng thái đã đọc!', error: false });
    } catch (e) {
      setSnackbar({ visible: true, message: 'Lỗi xóa trạng thái đã đọc!', error: true });
    }
  };

  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator /></View>;
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text variant="titleLarge" style={{ marginBottom: 12 }}>Thông báo</Text>
      <TouchableOpacity onPress={handleDeleteAllRead} style={{ marginBottom: 12, alignSelf: 'flex-end' }}>
        <Text style={{ color: '#d32f2f', fontWeight: 'bold' }}>Xóa tất cả đã đọc</Text>
      </TouchableOpacity>
      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleMarkRead(item.id)}>
            <Card style={{ marginBottom: 12, backgroundColor: readMap[item.id] ? '#f0f0f0' : '#fff' }}>
              <Card.Title 
                title={item.title} 
                subtitle={item.type}
                left={(props) => (
                  <Ionicons 
                    name={item.senderRole === 'admin' ? 'shield' : item.senderRole === 'teacher' ? 'school' : 'notifications'} 
                    size={32} 
                    color={item.senderRole === 'admin' ? '#d32f2f' : item.senderRole === 'teacher' ? '#007AFF' : '#888'} 
                    style={{ marginRight: 8 }}
                  />
                )}
              />
              <Card.Content>
                <Text style={{ fontWeight: readMap[item.id] ? 'normal' : 'bold' }}>{item.content}</Text>
                <Text style={{ color: '#888', marginTop: 6 }}>{item.createdAt && new Date(item.createdAt.seconds * 1000).toLocaleString()}</Text>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>Không có thông báo nào.</Text>}
      />
      <Snackbar
        visible={snackbar.visible}
        onDismiss={() => setSnackbar({ ...snackbar, visible: false })}
        duration={2000}
        style={{ backgroundColor: snackbar.error ? '#d32f2f' : '#43a047' }}
      >
        {snackbar.message}
      </Snackbar>
    </View>
  );
} 