import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, updateDoc, doc, deleteDoc } from 'firebase/firestore';

const db = getFirestore();

// Tạo yêu cầu mua thiết bị mới
export const createPurchaseRequest = async (requestData) => {
  try {
    const docRef = await addDoc(collection(db, 'purchaseRequests'), {
      ...requestData,
      createdAt: new Date(),
      status: 'pending', // pending, approved, rejected, ordered, received
      updatedAt: new Date()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating purchase request:', error);
    throw error;
  }
};

// Lấy danh sách yêu cầu mua theo trạng thái
export const getPurchaseRequestsByStatus = async (status) => {
  try {
    const q = query(
      collection(db, 'purchaseRequests'),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting purchase requests:', error);
    throw error;
  }
};

// Lấy tất cả yêu cầu mua
export const getAllPurchaseRequests = async () => {
  try {
    const q = query(
      collection(db, 'purchaseRequests'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting all purchase requests:', error);
    throw error;
  }
};

// Cập nhật trạng thái yêu cầu mua
export const updatePurchaseRequestStatus = async (requestId, status, notes = '') => {
  try {
    await updateDoc(doc(db, 'purchaseRequests', requestId), {
      status: status,
      notes: notes,
      updatedAt: new Date(),
      processedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating purchase request status:', error);
    throw error;
  }
};

// Tạo đơn hàng từ yêu cầu mua đã được duyệt
export const createOrderFromRequest = async (requestId, orderData) => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      requestId: requestId,
      createdAt: new Date(),
      status: 'ordered', // ordered, shipped, delivered, received
      updatedAt: new Date()
    });
    
    // Cập nhật trạng thái yêu cầu mua
    await updatePurchaseRequestStatus(requestId, 'ordered');
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// Lấy danh sách đơn hàng
export const getOrders = async () => {
  try {
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting orders:', error);
    throw error;
  }
};

// Cập nhật trạng thái đơn hàng
export const updateOrderStatus = async (orderId, status, trackingInfo = '') => {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: status,
      trackingInfo: trackingInfo,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

// Tạo bản ghi nhập kho
export const createInventoryRecord = async (orderId, inventoryData) => {
  try {
    const docRef = await addDoc(collection(db, 'inventory'), {
      ...inventoryData,
      orderId: orderId,
      receivedAt: new Date(),
      status: 'in_stock'
    });
    
    // Cập nhật trạng thái đơn hàng
    await updateOrderStatus(orderId, 'received');
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating inventory record:', error);
    throw error;
  }
};

// Lấy thống kê yêu cầu mua
export const getPurchaseStatistics = async () => {
  try {
    const requests = await getAllPurchaseRequests();
    const orders = await getOrders();
    
    const stats = {
      totalRequests: requests.length,
      pendingRequests: requests.filter(r => r.status === 'pending').length,
      approvedRequests: requests.filter(r => r.status === 'approved').length,
      rejectedRequests: requests.filter(r => r.status === 'rejected').length,
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'ordered').length,
      shippedOrders: orders.filter(o => o.status === 'shipped').length,
      deliveredOrders: orders.filter(o => o.status === 'delivered').length,
      receivedOrders: orders.filter(o => o.status === 'received').length
    };
    
    return stats;
  } catch (error) {
    console.error('Error getting purchase statistics:', error);
    throw error;
  }
};