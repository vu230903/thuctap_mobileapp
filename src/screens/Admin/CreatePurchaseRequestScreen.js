import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert
} from 'react-native';
import { Card, TextInput, Button, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { createPurchaseRequest } from '../../services/purchaseService';

export default function CreatePurchaseRequestScreen({ navigation }) {
  const [requestData, setRequestData] = useState({
    title: '',
    description: '',
    items: [],
    estimatedCost: '',
    supplierName: '',
    expectedDelivery: '',
    priority: 'medium',
    category: 'equipment'
  });

  const [newItem, setNewItem] = useState({
    name: '',
    quantity: '',
    unit: 'cái',
    estimatedPrice: ''
  });

  const priorities = [
    { value: 'low', label: 'Thấp', color: '#6BCF7F' },
    { value: 'medium', label: 'Trung bình', color: '#FFD93D' },
    { value: 'high', label: 'Cao', color: '#FF6B6B' }
  ];

  const categories = [
    { value: 'equipment', label: 'Thiết bị', icon: 'hardware-chip' },
    { value: 'supplies', label: 'Vật tư', icon: 'cube' },
    { value: 'software', label: 'Phần mềm', icon: 'laptop' },
    { value: 'maintenance', label: 'Bảo trì', icon: 'construct' }
  ];

  const handleAddItem = () => {
    if (!newItem.name || !newItem.quantity) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên và số lượng sản phẩm');
      return;
    }

    const item = {
      id: Date.now().toString(),
      name: newItem.name,
      quantity: parseInt(newItem.quantity),
      unit: newItem.unit,
      estimatedPrice: parseFloat(newItem.estimatedPrice) || 0
    };

    setRequestData({
      ...requestData,
      items: [...requestData.items, item]
    });

    setNewItem({
      name: '',
      quantity: '',
      unit: 'cái',
      estimatedPrice: ''
    });
  };

  const handleRemoveItem = (itemId) => {
    setRequestData({
      ...requestData,
      items: requestData.items.filter(item => item.id !== itemId)
    });
  };

  const calculateTotalCost = () => {
    return requestData.items.reduce((total, item) => {
      return total + (item.quantity * item.estimatedPrice);
    }, 0);
  };

  const handleSubmit = async () => {
    if (!requestData.title || !requestData.description) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin yêu cầu');
      return;
    }

    if (requestData.items.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng thêm ít nhất một sản phẩm');
      return;
    }

    try {
      const submitData = {
        ...requestData,
        estimatedCost: calculateTotalCost(),
        requestedBy: 'Admin', // Lấy từ context
        requestedAt: new Date(),
        status: 'pending'
      };

      await createPurchaseRequest(submitData);
      Alert.alert(
        'Thành công', 
        'Đã tạo yêu cầu mua thiết bị thành công',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tạo yêu cầu mua thiết bị');
    }
  };

  const getPriorityInfo = (priority) => {
    return priorities.find(p => p.value === priority) || priorities[1];
  };

  const getCategoryInfo = (category) => {
    return categories.find(c => c.value === category) || categories[0];
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Tạo yêu cầu mua thiết bị</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        {/* Thông tin cơ bản */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Thông tin cơ bản</Text>
            
            <TextInput
              label="Tiêu đề yêu cầu *"
              value={requestData.title}
              onChangeText={(text) => setRequestData({...requestData, title: text})}
              style={styles.input}
            />
            
            <TextInput
              label="Mô tả chi tiết *"
              value={requestData.description}
              onChangeText={(text) => setRequestData({...requestData, description: text})}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
            
            <TextInput
              label="Nhà cung cấp"
              value={requestData.supplierName}
              onChangeText={(text) => setRequestData({...requestData, supplierName: text})}
              style={styles.input}
            />
            
            <TextInput
              label="Ngày dự kiến giao hàng"
              value={requestData.expectedDelivery}
              onChangeText={(text) => setRequestData({...requestData, expectedDelivery: text})}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Phân loại và ưu tiên */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Phân loại và ưu tiên</Text>
            
            <View style={styles.categoryContainer}>
              <Text style={styles.label}>Loại yêu cầu:</Text>
              <View style={styles.chipContainer}>
                {categories.map(category => (
                  <TouchableOpacity
                    key={category.value}
                    style={[
                      styles.categoryChip,
                      requestData.category === category.value && styles.categoryChipActive
                    ]}
                    onPress={() => setRequestData({...requestData, category: category.value})}
                  >
                    <Ionicons 
                      name={category.icon} 
                      size={16} 
                      color={requestData.category === category.value ? '#fff' : '#007AFF'} 
                    />
                    <Text style={[
                      styles.categoryText,
                      requestData.category === category.value && styles.categoryTextActive
                    ]}>
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.priorityContainer}>
              <Text style={styles.label}>Mức độ ưu tiên:</Text>
              <View style={styles.chipContainer}>
                {priorities.map(priority => (
                  <TouchableOpacity
                    key={priority.value}
                    style={[
                      styles.priorityChip,
                      { backgroundColor: requestData.priority === priority.value ? priority.color : '#f0f0f0' }
                    ]}
                    onPress={() => setRequestData({...requestData, priority: priority.value})}
                  >
                    <Text style={[
                      styles.priorityText,
                      { color: requestData.priority === priority.value ? '#fff' : '#333' }
                    ]}>
                      {priority.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Danh sách sản phẩm */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Danh sách sản phẩm</Text>
            
            {/* Form thêm sản phẩm */}
            <View style={styles.addItemForm}>
              <TextInput
                label="Tên sản phẩm"
                value={newItem.name}
                onChangeText={(text) => setNewItem({...newItem, name: text})}
                style={styles.input}
              />
              
              <View style={styles.rowInputs}>
                <TextInput
                  label="Số lượng"
                  value={newItem.quantity}
                  onChangeText={(text) => setNewItem({...newItem, quantity: text})}
                  keyboardType="numeric"
                  style={[styles.input, styles.halfInput]}
                />
                
                <TextInput
                  label="Đơn vị"
                  value={newItem.unit}
                  onChangeText={(text) => setNewItem({...newItem, unit: text})}
                  style={[styles.input, styles.halfInput]}
                />
              </View>
              
              <TextInput
                label="Giá dự kiến (VNĐ)"
                value={newItem.estimatedPrice}
                onChangeText={(text) => setNewItem({...newItem, estimatedPrice: text})}
                keyboardType="numeric"
                style={styles.input}
              />
              
              <Button 
                mode="outlined" 
                onPress={handleAddItem}
                style={styles.addButton}
              >
                Thêm sản phẩm
              </Button>
            </View>
            
            {/* Danh sách sản phẩm đã thêm */}
            {requestData.items.map(item => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDetails}>
                    {item.quantity} {item.unit} × {item.estimatedPrice.toLocaleString('vi-VN')} VNĐ
                  </Text>
                  <Text style={styles.itemTotal}>
                    = {(item.quantity * item.estimatedPrice).toLocaleString('vi-VN')} VNĐ
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={() => handleRemoveItem(item.id)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close-circle" size={24} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
            ))}
            
            {requestData.items.length > 0 && (
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Tổng chi phí dự kiến:</Text>
                <Text style={styles.totalAmount}>
                  {calculateTotalCost().toLocaleString('vi-VN')} VNĐ
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Nút gửi */}
        <Button 
          mode="contained" 
          onPress={handleSubmit}
          style={styles.submitButton}
          contentStyle={styles.submitButtonContent}
        >
          Tạo yêu cầu mua thiết bị
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  input: {
    marginBottom: 16,
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  categoryContainer: {
    marginBottom: 16,
  },
  priorityContainer: {
    marginBottom: 16,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#fff',
  },
  categoryChipActive: {
    backgroundColor: '#007AFF',
  },
  categoryText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#007AFF',
  },
  categoryTextActive: {
    color: '#fff',
  },
  priorityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  addItemForm: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  addButton: {
    marginTop: 8,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  itemDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 2,
  },
  removeButton: {
    padding: 4,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    marginTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  submitButton: {
    marginTop: 16,
    marginBottom: 32,
  },
  submitButtonContent: {
    paddingVertical: 8,
  },
});