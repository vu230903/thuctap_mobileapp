import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  RefreshControl
} from 'react-native';
import { Card, Chip, Button, TextInput, Portal, Dialog, SegmentedButtons } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { 
  getAllPurchaseRequests,
  updatePurchaseRequestStatus,
  createOrderFromRequest,
  getOrders,
  updateOrderStatus,
  createInventoryRecord,
  getPurchaseStatistics
} from '../../services/purchaseService';

export default function PurchaseManagementScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [actionNotes, setActionNotes] = useState('');

  const requestStatuses = [
    { value: 'pending', label: 'Chờ duyệt', color: '#FFD93D' },
    { value: 'approved', label: 'Đã duyệt', color: '#6BCF7F' },
    { value: 'rejected', label: 'Từ chối', color: '#FF6B6B' },
    { value: 'ordered', label: 'Đã đặt hàng', color: '#4D96FF' },
    { value: 'received', label: 'Đã nhận', color: '#9B59B6' }
  ];

  const orderStatuses = [
    { value: 'ordered', label: 'Đã đặt', color: '#4D96FF' },
    { value: 'shipped', label: 'Đang giao', color: '#FF8E53' },
    { value: 'delivered', label: 'Đã giao', color: '#6BCF7F' },
    { value: 'received', label: 'Đã nhận', color: '#9B59B6' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [requestsData, ordersData, statsData] = await Promise.all([
        getAllPurchaseRequests(),
        getOrders(),
        getPurchaseStatistics()
      ]);
      setRequests(requestsData);
      setOrders(ordersData);
      setStatistics(statsData);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      await updatePurchaseRequestStatus(requestId, action, actionNotes);
      setActionNotes('');
      setShowRequestModal(false);
      setSelectedRequest(null);
      await loadData();
      Alert.alert('Thành công', `Đã ${action === 'approved' ? 'duyệt' : 'từ chối'} yêu cầu`);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedRequest) return;
    
    try {
      const orderData = {
        supplierName: selectedRequest.supplierName || 'Nhà cung cấp',
        items: selectedRequest.items || [],
        totalAmount: selectedRequest.estimatedCost || 0,
        expectedDelivery: selectedRequest.expectedDelivery || new Date(),
        notes: actionNotes
      };
      
      await createOrderFromRequest(selectedRequest.id, orderData);
      setActionNotes('');
      setShowOrderModal(false);
      setSelectedRequest(null);
      await loadData();
      Alert.alert('Thành công', 'Đã tạo đơn hàng');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tạo đơn hàng');
    }
  };

  const handleOrderStatusUpdate = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status, actionNotes);
      setActionNotes('');
      setShowOrderModal(false);
      setSelectedOrder(null);
      await loadData();
      Alert.alert('Thành công', 'Đã cập nhật trạng thái đơn hàng');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const handleReceiveInventory = async () => {
    if (!selectedOrder) return;
    
    try {
      const inventoryData = {
        items: selectedOrder.items || [],
        receivedBy: 'Admin', // Lấy từ context
        condition: 'good',
        notes: actionNotes
      };
      
      await createInventoryRecord(selectedOrder.id, inventoryData);
      setActionNotes('');
      setShowInventoryModal(false);
      setSelectedOrder(null);
      await loadData();
      Alert.alert('Thành công', 'Đã nhập kho');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể nhập kho');
    }
  };

  const getStatusInfo = (status, type = 'request') => {
    const statuses = type === 'request' ? requestStatuses : orderStatuses;
    return statuses.find(s => s.value === status) || statuses[0];
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleString('vi-VN');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const renderStatistics = () => (
    <View style={styles.statsContainer}>
      <Text style={styles.sectionTitle}>Thống kê</Text>
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Ionicons name="document-text" size={24} color="#4D96FF" />
            <Text style={styles.statNumber}>{statistics.totalRequests || 0}</Text>
            <Text style={styles.statLabel}>Yêu cầu mua</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Ionicons name="time" size={24} color="#FFD93D" />
            <Text style={styles.statNumber}>{statistics.pendingRequests || 0}</Text>
            <Text style={styles.statLabel}>Chờ duyệt</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Ionicons name="checkmark-circle" size={24} color="#6BCF7F" />
            <Text style={styles.statNumber}>{statistics.approvedRequests || 0}</Text>
            <Text style={styles.statLabel}>Đã duyệt</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Ionicons name="cube" size={24} color="#9B59B6" />
            <Text style={styles.statNumber}>{statistics.totalOrders || 0}</Text>
            <Text style={styles.statLabel}>Đơn hàng</Text>
          </Card.Content>
        </Card>
      </View>
    </View>
  );

  const renderRequests = () => (
    <View style={styles.listContainer}>
      <Text style={styles.sectionTitle}>Yêu cầu mua thiết bị</Text>
      {requests.map(request => {
        const statusInfo = getStatusInfo(request.status, 'request');
        return (
          <Card key={request.id} style={styles.itemCard}>
            <Card.Content>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{request.title || 'Yêu cầu mua thiết bị'}</Text>
                <Chip 
                  style={[styles.statusChip, { backgroundColor: statusInfo.color }]}
                  textStyle={styles.statusText}
                >
                  {statusInfo.label}
                </Chip>
              </View>
              
              <Text style={styles.itemContent}>
                {request.description || 'Không có mô tả'}
              </Text>
              
              <View style={styles.itemMeta}>
                <Text style={styles.metaText}>
                  Yêu cầu bởi: {request.requestedBy || 'Không xác định'}
                </Text>
                <Text style={styles.metaText}>
                  Ngày tạo: {formatDate(request.createdAt)}
                </Text>
                {request.estimatedCost && (
                  <Text style={styles.metaText}>
                    Chi phí dự kiến: {formatCurrency(request.estimatedCost)}
                  </Text>
                )}
              </View>
              
              {request.status === 'pending' && (
                <View style={styles.actionButtons}>
                  <Button 
                    mode="contained" 
                    style={[styles.actionButton, { backgroundColor: '#6BCF7F' }]}
                    onPress={() => {
                      setSelectedRequest(request);
                      setShowRequestModal(true);
                    }}
                  >
                    Duyệt
                  </Button>
                  <Button 
                    mode="outlined" 
                    style={[styles.actionButton, { borderColor: '#FF6B6B' }]}
                    textColor="#FF6B6B"
                    onPress={() => {
                      setSelectedRequest(request);
                      setActionNotes('Từ chối yêu cầu');
                      handleRequestAction(request.id, 'rejected');
                    }}
                  >
                    Từ chối
                  </Button>
                </View>
              )}
              
              {request.status === 'approved' && (
                <Button 
                  mode="contained" 
                  style={styles.actionButton}
                  onPress={() => {
                    setSelectedRequest(request);
                    setShowOrderModal(true);
                  }}
                >
                  Tạo đơn hàng
                </Button>
              )}
            </Card.Content>
          </Card>
        );
      })}
    </View>
  );

  const renderOrders = () => (
    <View style={styles.listContainer}>
      <Text style={styles.sectionTitle}>Theo dõi đơn hàng</Text>
      {orders.map(order => {
        const statusInfo = getStatusInfo(order.status, 'order');
        return (
          <Card key={order.id} style={styles.itemCard}>
            <Card.Content>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>
                  Đơn hàng #{order.id.slice(-8)}
                </Text>
                <Chip 
                  style={[styles.statusChip, { backgroundColor: statusInfo.color }]}
                  textStyle={styles.statusText}
                >
                  {statusInfo.label}
                </Chip>
              </View>
              
              <Text style={styles.itemContent}>
                Nhà cung cấp: {order.supplierName || 'Không xác định'}
              </Text>
              
              <View style={styles.itemMeta}>
                <Text style={styles.metaText}>
                  Tổng tiền: {formatCurrency(order.totalAmount || 0)}
                </Text>
                <Text style={styles.metaText}>
                  Ngày đặt: {formatDate(order.createdAt)}
                </Text>
                {order.expectedDelivery && (
                  <Text style={styles.metaText}>
                    Dự kiến giao: {formatDate(order.expectedDelivery)}
                  </Text>
                )}
                {order.trackingInfo && (
                  <Text style={styles.metaText}>
                    Mã vận đơn: {order.trackingInfo}
                  </Text>
                )}
              </View>
              
              <View style={styles.actionButtons}>
                <Button 
                  mode="outlined" 
                  style={styles.actionButton}
                  onPress={() => {
                    setSelectedOrder(order);
                    setShowOrderModal(true);
                  }}
                >
                  Cập nhật
                </Button>
                
                {order.status === 'delivered' && (
                  <Button 
                    mode="contained" 
                    style={[styles.actionButton, { backgroundColor: '#9B59B6' }]}
                    onPress={() => {
                      setSelectedOrder(order);
                      setShowInventoryModal(true);
                    }}
                  >
                    Nhập kho
                  </Button>
                )}
              </View>
            </Card.Content>
          </Card>
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Mua sắm</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreatePurchaseRequest')}
          >
            <Ionicons name="add" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={onRefresh}>
            <Ionicons name="refresh" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <SegmentedButtons
          value={activeTab}
          onValueChange={setActiveTab}
          buttons={[
            { value: 'requests', label: 'Yêu cầu mua' },
            { value: 'orders', label: 'Đơn hàng' },
            { value: 'stats', label: 'Thống kê' }
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'stats' && renderStatistics()}
        {activeTab === 'requests' && renderRequests()}
        {activeTab === 'orders' && renderOrders()}
      </ScrollView>

      {/* Modal xử lý yêu cầu */}
      <Portal>
        <Dialog visible={showRequestModal} onDismiss={() => setShowRequestModal(false)}>
          <Dialog.Title>Duyệt yêu cầu mua</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.modalContent}>
              {selectedRequest?.title || 'Yêu cầu mua thiết bị'}
            </Text>
            <TextInput
              label="Ghi chú (tùy chọn)"
              value={actionNotes}
              onChangeText={setActionNotes}
              multiline
              style={styles.modalInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowRequestModal(false)}>Hủy</Button>
            <Button onPress={() => handleRequestAction(selectedRequest?.id, 'approved')}>
              Duyệt
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal tạo đơn hàng */}
      <Portal>
        <Dialog visible={showOrderModal} onDismiss={() => setShowOrderModal(false)}>
          <Dialog.Title>Tạo đơn hàng</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.modalContent}>
              Tạo đơn hàng từ yêu cầu: {selectedRequest?.title || selectedOrder?.id}
            </Text>
            <TextInput
              label="Ghi chú"
              value={actionNotes}
              onChangeText={setActionNotes}
              multiline
              style={styles.modalInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowOrderModal(false)}>Hủy</Button>
            {selectedRequest ? (
              <Button onPress={handleCreateOrder}>Tạo đơn hàng</Button>
            ) : (
              <Button onPress={() => handleOrderStatusUpdate(selectedOrder?.id, 'shipped')}>
                Cập nhật
              </Button>
            )}
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal nhập kho */}
      <Portal>
        <Dialog visible={showInventoryModal} onDismiss={() => setShowInventoryModal(false)}>
          <Dialog.Title>Nhập kho</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.modalContent}>
              Xác nhận nhập kho cho đơn hàng #{selectedOrder?.id?.slice(-8)}
            </Text>
            <TextInput
              label="Ghi chú tình trạng"
              value={actionNotes}
              onChangeText={setActionNotes}
              multiline
              style={styles.modalInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowInventoryModal(false)}>Hủy</Button>
            <Button onPress={handleReceiveInventory}>Nhập kho</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  tabContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    flex: 1,
  },
  itemCard: {
    marginBottom: 12,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusChip: {
    height: 28,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
  },
  itemContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  itemMeta: {
    marginBottom: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    minWidth: 80,
  },
  modalContent: {
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  modalInput: {
    marginBottom: 8,
  },
});