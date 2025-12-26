import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  RefreshControl,
  Modal
} from 'react-native';
import { Card, Chip, Button, TextInput, Portal, Dialog } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { 
  getAllNotifications, 
  markNotificationAsRead,
  createDeviceBrokenNotification,
  createDeviceLostNotification,
  createDeviceLateNotification,
  createOutOfStockNotification,
  createFacilityFeedbackNotification,
  createSupplierFeedbackNotification
} from '../../services/notificationService';

export default function AdvancedNotificationScreen() {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNotification, setNewNotification] = useState({
    type: 'device_broken',
    title: '',
    content: '',
    priority: 'medium',
    category: 'equipment'
  });

  const filters = [
    { key: 'all', label: 'Tất cả', icon: 'list' },
    { key: 'equipment', label: 'Thiết bị', icon: 'hardware-chip' },
    { key: 'inventory', label: 'Kho hàng', icon: 'archive' },
    { key: 'feedback', label: 'Phản hồi', icon: 'chatbubbles' },
    { key: 'unread', label: 'Chưa đọc', icon: 'mail-unread' }
  ];

  const notificationTypes = [
    { key: 'device_broken', label: 'Thiết bị hư', icon: 'warning', color: '#FF6B6B' },
    { key: 'device_lost', label: 'Thiết bị mất', icon: 'search', color: '#FF8E53' },
    { key: 'device_late', label: 'Thiết bị trễ', icon: 'time', color: '#FFD93D' },
    { key: 'out_of_stock', label: 'Hết hàng', icon: 'close-circle', color: '#6BCF7F' },
    { key: 'facility_feedback', label: 'Phản hồi cơ sở', icon: 'business', color: '#4D96FF' },
    { key: 'supplier_feedback', label: 'Phản hồi NCC', icon: 'storefront', color: '#9B59B6' }
  ];

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, selectedFilter]);

  const loadNotifications = async () => {
    try {
      const data = await getAllNotifications();
      setNotifications(data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông báo');
    }
  };

  const filterNotifications = () => {
    let filtered = [...notifications];
    
    if (selectedFilter === 'unread') {
      filtered = filtered.filter(n => !n.isRead);
    } else if (selectedFilter !== 'all') {
      filtered = filtered.filter(n => n.category === selectedFilter);
    }
    
    setFilteredNotifications(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      await loadNotifications();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đánh dấu đã đọc');
    }
  };

  const handleCreateNotification = async () => {
    if (!newNotification.title || !newNotification.content) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      let notificationData = {
        title: newNotification.title,
        content: newNotification.content,
        priority: newNotification.priority,
        category: newNotification.category,
        userId: 'admin' // Hoặc lấy từ context
      };

      switch (newNotification.type) {
        case 'device_broken':
          await createDeviceBrokenNotification(
            { id: 'temp', name: newNotification.title, code: 'TEMP' },
            'Cơ sở chính'
          );
          break;
        case 'device_lost':
          await createDeviceLostNotification(
            { id: 'temp', name: newNotification.title, code: 'TEMP' },
            'Cơ sở chính'
          );
          break;
        case 'device_late':
          await createDeviceLateNotification(
            { id: 'temp', name: newNotification.title, code: 'TEMP' },
            'Cơ sở chính',
            new Date().toLocaleString()
          );
          break;
        case 'out_of_stock':
          await createOutOfStockNotification(
            { id: 'temp', name: newNotification.title, code: 'TEMP' },
            0
          );
          break;
        case 'facility_feedback':
          await createFacilityFeedbackNotification(
            { id: 'temp', name: 'Cơ sở chính' },
            newNotification.content
          );
          break;
        case 'supplier_feedback':
          await createSupplierFeedbackNotification(
            { id: 'temp', name: 'Nhà cung cấp' },
            newNotification.content
          );
          break;
        default:
          await createDeviceBrokenNotification(
            { id: 'temp', name: newNotification.title, code: 'TEMP' },
            'Cơ sở chính'
          );
      }

      setShowCreateModal(false);
      setNewNotification({
        type: 'device_broken',
        title: '',
        content: '',
        priority: 'medium',
        category: 'equipment'
      });
      await loadNotifications();
      Alert.alert('Thành công', 'Đã tạo thông báo');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tạo thông báo');
    }
  };

  const getNotificationType = (type) => {
    return notificationTypes.find(nt => nt.key === type) || notificationTypes[0];
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#FF6B6B';
      case 'medium': return '#FFD93D';
      case 'low': return '#6BCF7F';
      default: return '#4D96FF';
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleString('vi-VN');
  };

  return (
    <View style={styles.container}>
      {/* Header với bộ lọc */}
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Thông báo</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Bộ lọc */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        {filters.map(filter => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterChip,
              selectedFilter === filter.key && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilter(filter.key)}
          >
            <Ionicons 
              name={filter.icon} 
              size={16} 
              color={selectedFilter === filter.key ? '#fff' : '#007AFF'} 
            />
            <Text style={[
              styles.filterText,
              selectedFilter === filter.key && styles.filterTextActive
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Danh sách thông báo */}
      <ScrollView
        style={styles.notificationsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredNotifications.map(notification => {
          const typeInfo = getNotificationType(notification.type);
          return (
            <Card 
              key={notification.id} 
              style={[
                styles.notificationCard,
                !notification.isRead && styles.unreadCard
              ]}
              onPress={() => {
                setSelectedNotification(notification);
                if (!notification.isRead) {
                  handleMarkAsRead(notification.id);
                }
              }}
            >
              <Card.Content>
                <View style={styles.notificationHeader}>
                  <View style={styles.notificationType}>
                    <Ionicons 
                      name={typeInfo.icon} 
                      size={20} 
                      color={typeInfo.color} 
                    />
                    <Text style={styles.notificationTitle}>
                      {notification.title}
                    </Text>
                  </View>
                  <View style={styles.notificationMeta}>
                    <Chip 
                      style={[styles.priorityChip, { backgroundColor: getPriorityColor(notification.priority) }]}
                      textStyle={styles.priorityText}
                    >
                      {notification.priority}
                    </Chip>
                    {!notification.isRead && (
                      <View style={styles.unreadDot} />
                    )}
                  </View>
                </View>
                
                <Text style={styles.notificationContent} numberOfLines={2}>
                  {notification.content}
                </Text>
                
                <View style={styles.notificationFooter}>
                  <Text style={styles.notificationDate}>
                    {formatDate(notification.createdAt)}
                  </Text>
                  <Text style={styles.notificationCategory}>
                    {notification.category}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          );
        })}
        
        {filteredNotifications.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Không có thông báo nào</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal tạo thông báo mới */}
      <Portal>
        <Dialog visible={showCreateModal} onDismiss={() => setShowCreateModal(false)}>
          <Dialog.Title>Tạo thông báo mới</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Tiêu đề"
              value={newNotification.title}
              onChangeText={(text) => setNewNotification({...newNotification, title: text})}
              style={styles.input}
            />
            
            <TextInput
              label="Nội dung"
              value={newNotification.content}
              onChangeText={(text) => setNewNotification({...newNotification, content: text})}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
            
            <View style={styles.typeSelector}>
              <Text style={styles.selectorLabel}>Loại thông báo:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {notificationTypes.map(type => (
                  <TouchableOpacity
                    key={type.key}
                    style={[
                      styles.typeOption,
                      newNotification.type === type.key && styles.typeOptionActive
                    ]}
                    onPress={() => setNewNotification({...newNotification, type: type.key})}
                  >
                    <Ionicons 
                      name={type.icon} 
                      size={20} 
                      color={newNotification.type === type.key ? '#fff' : type.color} 
                    />
                    <Text style={[
                      styles.typeOptionText,
                      newNotification.type === type.key && styles.typeOptionTextActive
                    ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowCreateModal(false)}>Hủy</Button>
            <Button onPress={handleCreateNotification}>Tạo</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal chi tiết thông báo */}
      <Portal>
        <Dialog 
          visible={!!selectedNotification} 
          onDismiss={() => setSelectedNotification(null)}
        >
          <Dialog.Title>{selectedNotification?.title}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.detailContent}>
              {selectedNotification?.content}
            </Text>
            <View style={styles.detailMeta}>
              <Text style={styles.detailDate}>
                Thời gian: {formatDate(selectedNotification?.createdAt)}
              </Text>
              <Text style={styles.detailCategory}>
                Loại: {selectedNotification?.category}
              </Text>
              <Text style={styles.detailPriority}>
                Ưu tiên: {selectedNotification?.priority}
              </Text>
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSelectedNotification(null)}>Đóng</Button>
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
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  createButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#fff',
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    marginLeft: 4,
    color: '#007AFF',
    fontSize: 12,
  },
  filterTextActive: {
    color: '#fff',
  },
  notificationsList: {
    flex: 1,
    padding: 16,
  },
  notificationCard: {
    marginBottom: 12,
    elevation: 2,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  notificationType: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#333',
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityChip: {
    height: 24,
  },
  priorityText: {
    fontSize: 10,
    color: '#fff',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginLeft: 8,
  },
  notificationContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
  },
  notificationCategory: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  input: {
    marginBottom: 16,
  },
  typeSelector: {
    marginTop: 16,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  typeOptionActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeOptionText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#333',
  },
  typeOptionTextActive: {
    color: '#fff',
  },
  detailContent: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  detailMeta: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 16,
  },
  detailDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailPriority: {
    fontSize: 14,
    color: '#666',
  },
});