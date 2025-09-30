import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  Dimensions,
  Platform,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
// import { supabase } from '../supabase';

const { width } = Dimensions.get('window');

const MerchantOrders = ({ merchantLocation, merchantId }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentTab, setCurrentTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [showCancellationModal, setShowCancellationModal] = useState(false);

  useEffect(() => {
    fetchMerchantOrders();
    
    // Set up real-time updates
    const channel = supabase
      .channel('orders_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders',
      }, () => {
        fetchMerchantOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchantLocation]);

  const fetchMerchantOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`*, users:user_email ( default_address, name, phone )`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error.message);
        Alert.alert('Error', 'Failed to load orders');
        return;
      }

      const filtered = data.filter((order) => {
        const userAddress = order.users?.default_address?.toLowerCase() || '';
        return userAddress.includes(merchantLocation.toLowerCase());
      });

      setOrders(filtered);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updateOrderStatus = async (orderId, updates) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId);

      if (error) throw error;

      Alert.alert('Success', 'Order updated successfully!');
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, ...updates } : order
      ));
    } catch (error) {
      console.error('Error updating order:', error);
      Alert.alert('Error', 'Failed to update order');
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchMatch = 
      order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.users?.phone?.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());

    if (currentTab === 'pending') {
      return searchMatch && !order.accepted_by_merchant;
    } else if (currentTab === 'preparing') {
      return searchMatch && order.accepted_by_merchant && !order.order_ready;
    } else if (currentTab === 'ready') {
      return searchMatch && order.order_ready && !order.handed_to_rider;
    } else if (currentTab === 'delivered') {
      return searchMatch && order.handed_to_rider;
    }
    return searchMatch;
  });

  const getOrderCount = (status) => {
    if (status === 'pending') {
      return orders.filter(order => !order.accepted_by_merchant).length;
    } else if (status === 'preparing') {
      return orders.filter(order => order.accepted_by_merchant && !order.order_ready).length;
    } else if (status === 'ready') {
      return orders.filter(order => order.order_ready && !order.handed_to_rider).length;
    } else if (status === 'delivered') {
      return orders.filter(order => order.handed_to_rider).length;
    }
    return 0;
  };

  const tabs = [
    { key: 'pending', label: 'Pending', color: '#ff6b6b' },
    { key: 'preparing', label: 'Preparing', color: '#ffa500' },
    { key: 'ready', label: 'Ready', color: '#4ecdc4' },
    { key: 'delivered', label: 'Delivered', color: '#45b7d1' },
  ];

  const getStatusColor = (order) => {
    if (!order.accepted_by_merchant) return '#ff6b6b';
    if (order.accepted_by_merchant && !order.order_ready) return '#ffa500';
    if (order.order_ready && !order.handed_to_rider) return '#4ecdc4';
    if (order.handed_to_rider) return '#45b7d1';
    return '#999';
  };

  const renderOrderCard = ({ item }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => setSelectedOrder(item)}
      activeOpacity={0.7}
    >
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item) }]}>
          <Text style={styles.statusText}>
            {!item.accepted_by_merchant ? 'Pending' :
             item.accepted_by_merchant && !item.order_ready ? 'Preparing' :
             item.order_ready && !item.handed_to_rider ? 'Ready' : 'Delivered'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.customerName}>{item.users?.name || 'Customer'}</Text>
      <Text style={styles.orderAddress} numberOfLines={2}>{item.users?.default_address}</Text>
      <Text style={styles.orderDate}>{new Date(item.created_at).toLocaleString()}</Text>
      <Text style={styles.orderTotal}>₹{item.total_price}</Text>
    </TouchableOpacity>
  );

  const renderTabBar = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tab,
            currentTab === tab.key && { backgroundColor: tab.color }
          ]}
          onPress={() => setCurrentTab(tab.key)}
        >
          <Text style={[
            styles.tabText,
            currentTab === tab.key && styles.activeTabText
          ]}>
            {tab.label} ({getOrderCount(tab.key)})
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading Orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search orders..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          placeholderTextColor="#666"
        />
      </View>

      {/* Tab Bar */}
      {renderTabBar()}

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id.toString()}
        style={styles.ordersList}
        contentContainerStyle={styles.ordersContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchMerchantOrders();
            }}
            colors={['#4CAF50']}
            tintColor="#4CAF50"
          />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="inbox" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No orders found in this category</Text>
          </View>
        )}
      />

      {/* Order Detail Modal */}
      <Modal
        visible={!!selectedOrder}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedOrder(null)}
      >
        {selectedOrder && (
          <ScrollView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Order Details</Text>
              <View style={styles.placeholder} />
            </View>

            <View style={styles.orderDetail}>
              <Text style={styles.detailOrderId}>Order #{selectedOrder.id.slice(0, 8)}</Text>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Customer Information</Text>
                <Text style={styles.detailText}>Name: {selectedOrder.users?.name || 'N/A'}</Text>
                <Text style={styles.detailText}>Phone: {selectedOrder.users?.phone || 'Not provided'}</Text>
                <Text style={styles.detailText}>Address: {selectedOrder.users?.default_address}</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Order Information</Text>
                <Text style={styles.detailText}>Date: {new Date(selectedOrder.created_at).toLocaleString()}</Text>
                <Text style={styles.detailText}>Payment: {selectedOrder.payment_status || 'Unknown'}</Text>
                <Text style={styles.detailText}>Total: ₹{selectedOrder.total_price}</Text>
              </View>

              {/* Order Actions */}
              <View style={styles.actionButtons}>
                {!selectedOrder.accepted_by_merchant && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => {
                      updateOrderStatus(selectedOrder.id, { accepted_by_merchant: true });
                      setSelectedOrder(null);
                    }}
                  >
                    <Text style={styles.actionButtonText}>Accept Order</Text>
                  </TouchableOpacity>
                )}

                {selectedOrder.accepted_by_merchant && !selectedOrder.order_ready && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.readyButton]}
                    onPress={() => {
                      updateOrderStatus(selectedOrder.id, { order_ready: true });
                      setSelectedOrder(null);
                    }}
                  >
                    <Text style={styles.actionButtonText}>Mark as Ready</Text>
                  </TouchableOpacity>
                )}

                {selectedOrder.order_ready && !selectedOrder.handed_to_rider && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.handedButton]}
                    onPress={() => {
                      updateOrderStatus(selectedOrder.id, { handed_to_rider: true });
                      setSelectedOrder(null);
                    }}
                  >
                    <Text style={styles.actionButtonText}>Hand to Rider</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  tabContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    backgroundColor: '#e9ecef',
    borderRadius: 20,
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: 'white',
    fontWeight: '600',
  },
  ordersList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  ordersContent: {
    paddingBottom: 20,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  orderAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 24,
  },
  orderDetail: {
    padding: 20,
  },
  detailOrderId: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
  },
  detailSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  actionButtons: {
    marginTop: 20,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  readyButton: {
    backgroundColor: '#FF9800',
  },
  handedButton: {
    backgroundColor: '#2196F3',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MerchantOrders;
