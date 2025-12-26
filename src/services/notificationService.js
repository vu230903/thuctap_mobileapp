import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, updateDoc, doc } from 'firebase/firestore';

const db = getFirestore();

// Thêm thông báo mới
export const addNotification = async (notificationData) => {
  try {
    const docRef = await addDoc(collection(db, 'notifications'), {
      ...notificationData,
      createdAt: new Date(),
      isRead: false,
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding notification:', error);
    throw error;
  }
};

// Lấy danh sách thông báo theo user
export const getNotificationsByUser = async (userId) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting notifications:', error);
    throw error;
  }
};

// Lấy tất cả thông báo (cho admin)
export const getAllNotifications = async () => {
  try {
    const q = query(
      collection(db, 'notifications'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting all notifications:', error);
    throw error;
  }
};

// Đánh dấu thông báo đã đọc
export const markNotificationAsRead = async (notificationId) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true,
      readAt: new Date()
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

// Tạo thông báo thiết bị hư
export const createDeviceBrokenNotification = async (deviceData, location) => {
  return await addNotification({
    type: 'device_broken',
    title: 'Thiết bị bị hư hỏng',
    content: `Thiết bị ${deviceData.name} (Mã: ${deviceData.code}) tại ${location} bị hư hỏng và cần sửa chữa.`,
    deviceId: deviceData.id,
    location: location,
    priority: 'high',
    category: 'equipment'
  });
};

// Tạo thông báo thiết bị mất
export const createDeviceLostNotification = async (deviceData, location) => {
  return await addNotification({
    type: 'device_lost',
    title: 'Thiết bị bị mất',
    content: `Thiết bị ${deviceData.name} (Mã: ${deviceData.code}) tại ${location} bị mất và cần tìm kiếm.`,
    deviceId: deviceData.id,
    location: location,
    priority: 'high',
    category: 'equipment'
  });
};

// Tạo thông báo thiết bị trễ
export const createDeviceLateNotification = async (deviceData, location, expectedTime) => {
  return await addNotification({
    type: 'device_late',
    title: 'Thiết bị đến trễ',
    content: `Thiết bị ${deviceData.name} (Mã: ${deviceData.code}) tại ${location} đến trễ so với dự kiến (${expectedTime}).`,
    deviceId: deviceData.id,
    location: location,
    priority: 'medium',
    category: 'equipment'
  });
};

// Tạo thông báo hết hàng
export const createOutOfStockNotification = async (itemData, currentStock) => {
  return await addNotification({
    type: 'out_of_stock',
    title: 'Thiết bị hết hàng trong kho',
    content: `Thiết bị ${itemData.name} (Mã: ${itemData.code}) đã hết hàng trong kho. Số lượng hiện tại: ${currentStock}.`,
    itemId: itemData.id,
    priority: 'high',
    category: 'inventory'
  });
};

// Tạo thông báo phản hồi từ cơ sở
export const createFacilityFeedbackNotification = async (facilityData, feedback) => {
  return await addNotification({
    type: 'facility_feedback',
    title: 'Phản hồi từ cơ sở',
    content: `Cơ sở ${facilityData.name} đã gửi phản hồi: ${feedback}`,
    facilityId: facilityData.id,
    feedback: feedback,
    priority: 'medium',
    category: 'feedback'
  });
};

// Tạo thông báo phản hồi từ nhà cung cấp
export const createSupplierFeedbackNotification = async (supplierData, feedback) => {
  return await addNotification({
    type: 'supplier_feedback',
    title: 'Phản hồi từ nhà cung cấp',
    content: `Nhà cung cấp ${supplierData.name} đã gửi phản hồi: ${feedback}`,
    supplierId: supplierData.id,
    feedback: feedback,
    priority: 'medium',
    category: 'feedback'
  });
};