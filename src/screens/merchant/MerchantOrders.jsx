// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   ActivityIndicator,
//   Modal,
//   ScrollView,
//   TextInput,
//   Dimensions,
//   Platform,
//   RefreshControl,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// // import { supabase } from '../supabase';

// const { width } = Dimensions.get('window');

// const MerchantOrders = ({ merchantLocation, merchantId }) => {
//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [currentTab, setCurrentTab] = useState('pending');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [refreshing, setRefreshing] = useState(false);
//   const [cancellationReason, setCancellationReason] = useState('');
//   const [showCancellationModal, setShowCancellationModal] = useState(false);

//   useEffect(() => {
//     fetchMerchantOrders();
    
//     // Set up real-time updates
//     const channel = supabase
//       .channel('orders_changes')
//       .on('postgres_changes', {
//         event: '*',
//         schema: 'public',
//         table: 'orders',
//       }, () => {
//         fetchMerchantOrders();
//       })
//       .subscribe();

//     return () => {
//       supabase.removeChannel(channel);
//     };
//   }, [merchantLocation]);

//   const fetchMerchantOrders = async () => {
//     try {
//       setLoading(true);
//       const { data, error } = await supabase
//         .from('orders')
//         .select(`*, users:user_email ( default_address, name, phone )`)
//         .order('created_at', { ascending: false });

//       if (error) {
//         console.error('Error fetching orders:', error.message);
//         Alert.alert('Error', 'Failed to load orders');
//         return;
//       }

//       const filtered = data.filter((order) => {
//         const userAddress = order.users?.default_address?.toLowerCase() || '';
//         return userAddress.includes(merchantLocation.toLowerCase());
//       });

//       setOrders(filtered);
//     } catch (error) {
//       console.error('Error:', error);
//       Alert.alert('Error', 'Failed to load orders');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   const updateOrderStatus = async (orderId, updates) => {
//     try {
//       const { error } = await supabase
//         .from('orders')
//         .update(updates)
//         .eq('id', orderId);

//       if (error) throw error;

//       Alert.alert('Success', 'Order updated successfully!');
//       setOrders(orders.map(order => 
//         order.id === orderId ? { ...order, ...updates } : order
//       ));
//     } catch (error) {
//       console.error('Error updating order:', error);
//       Alert.alert('Error', 'Failed to update order');
//     }
//   };

//   const filteredOrders = orders.filter((order) => {
//     const searchMatch = 
//       order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       order.users?.phone?.includes(searchTerm) ||
//       order.id.toLowerCase().includes(searchTerm.toLowerCase());

//     if (currentTab === 'pending') {
//       return searchMatch && !order.accepted_by_merchant;
//     } else if (currentTab === 'preparing') {
//       return searchMatch && order.accepted_by_merchant && !order.order_ready;
//     } else if (currentTab === 'ready') {
//       return searchMatch && order.order_ready && !order.handed_to_rider;
//     } else if (currentTab === 'delivered') {
//       return searchMatch && order.handed_to_rider;
//     }
//     return searchMatch;
//   });

//   const getOrderCount = (status) => {
//     if (status === 'pending') {
//       return orders.filter(order => !order.accepted_by_merchant).length;
//     } else if (status === 'preparing') {
//       return orders.filter(order => order.accepted_by_merchant && !order.order_ready).length;
//     } else if (status === 'ready') {
//       return orders.filter(order => order.order_ready && !order.handed_to_rider).length;
//     } else if (status === 'delivered') {
//       return orders.filter(order => order.handed_to_rider).length;
//     }
//     return 0;
//   };

//   const tabs = [
//     { key: 'pending', label: 'Pending', color: '#ff6b6b' },
//     { key: 'preparing', label: 'Preparing', color: '#ffa500' },
//     { key: 'ready', label: 'Ready', color: '#4ecdc4' },
//     { key: 'delivered', label: 'Delivered', color: '#45b7d1' },
//   ];

//   const getStatusColor = (order) => {
//     if (!order.accepted_by_merchant) return '#ff6b6b';
//     if (order.accepted_by_merchant && !order.order_ready) return '#ffa500';
//     if (order.order_ready && !order.handed_to_rider) return '#4ecdc4';
//     if (order.handed_to_rider) return '#45b7d1';
//     return '#999';
//   };

//   const renderOrderCard = ({ item }) => (
//     <TouchableOpacity
//       style={styles.orderCard}
//       onPress={() => setSelectedOrder(item)}
//       activeOpacity={0.7}
//     >
//       <View style={styles.orderHeader}>
//         <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
//         <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item) }]}>
//           <Text style={styles.statusText}>
//             {!item.accepted_by_merchant ? 'Pending' :
//              item.accepted_by_merchant && !item.order_ready ? 'Preparing' :
//              item.order_ready && !item.handed_to_rider ? 'Ready' : 'Delivered'}
//           </Text>
//         </View>
//       </View>
      
//       <Text style={styles.customerName}>{item.users?.name || 'Customer'}</Text>
//       <Text style={styles.orderAddress} numberOfLines={2}>{item.users?.default_address}</Text>
//       <Text style={styles.orderDate}>{new Date(item.created_at).toLocaleString()}</Text>
//       <Text style={styles.orderTotal}>₹{item.total_price}</Text>
//     </TouchableOpacity>
//   );

//   const renderTabBar = () => (
//     <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
//       {tabs.map((tab) => (
//         <TouchableOpacity
//           key={tab.key}
//           style={[
//             styles.tab,
//             currentTab === tab.key && { backgroundColor: tab.color }
//           ]}
//           onPress={() => setCurrentTab(tab.key)}
//         >
//           <Text style={[
//             styles.tabText,
//             currentTab === tab.key && styles.activeTabText
//           ]}>
//             {tab.label} ({getOrderCount(tab.key)})
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </ScrollView>
//   );

//   if (loading && !refreshing) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4CAF50" />
//         <Text style={styles.loadingText}>Loading Orders...</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Search Bar */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#666" />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search orders..."
//           value={searchTerm}
//           onChangeText={setSearchTerm}
//           placeholderTextColor="#666"
//         />
//       </View>

//       {/* Tab Bar */}
//       {renderTabBar()}

//       {/* Orders List */}
//       <FlatList
//         data={filteredOrders}
//         renderItem={renderOrderCard}
//         keyExtractor={(item) => item.id.toString()}
//         style={styles.ordersList}
//         contentContainerStyle={styles.ordersContent}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={() => {
//               setRefreshing(true);
//               fetchMerchantOrders();
//             }}
//             colors={['#4CAF50']}
//             tintColor="#4CAF50"
//           />
//         }
//         ListEmptyComponent={() => (
//           <View style={styles.emptyContainer}>
//             <Icon name="inbox" size={64} color="#ccc" />
//             <Text style={styles.emptyText}>No orders found in this category</Text>
//           </View>
//         )}
//       />

//       {/* Order Detail Modal */}
//       <Modal
//         visible={!!selectedOrder}
//         animationType="slide"
//         presentationStyle="pageSheet"
//         onRequestClose={() => setSelectedOrder(null)}
//       >
//         {selectedOrder && (
//           <ScrollView style={styles.modalContainer}>
//             <View style={styles.modalHeader}>
//               <TouchableOpacity onPress={() => setSelectedOrder(null)}>
//                 <Icon name="close" size={24} color="#333" />
//               </TouchableOpacity>
//               <Text style={styles.modalTitle}>Order Details</Text>
//               <View style={styles.placeholder} />
//             </View>

//             <View style={styles.orderDetail}>
//               <Text style={styles.detailOrderId}>Order #{selectedOrder.id.slice(0, 8)}</Text>
              
//               <View style={styles.detailSection}>
//                 <Text style={styles.sectionTitle}>Customer Information</Text>
//                 <Text style={styles.detailText}>Name: {selectedOrder.users?.name || 'N/A'}</Text>
//                 <Text style={styles.detailText}>Phone: {selectedOrder.users?.phone || 'Not provided'}</Text>
//                 <Text style={styles.detailText}>Address: {selectedOrder.users?.default_address}</Text>
//               </View>

//               <View style={styles.detailSection}>
//                 <Text style={styles.sectionTitle}>Order Information</Text>
//                 <Text style={styles.detailText}>Date: {new Date(selectedOrder.created_at).toLocaleString()}</Text>
//                 <Text style={styles.detailText}>Payment: {selectedOrder.payment_status || 'Unknown'}</Text>
//                 <Text style={styles.detailText}>Total: ₹{selectedOrder.total_price}</Text>
//               </View>

//               {/* Order Actions */}
//               <View style={styles.actionButtons}>
//                 {!selectedOrder.accepted_by_merchant && (
//                   <TouchableOpacity
//                     style={[styles.actionButton, styles.acceptButton]}
//                     onPress={() => {
//                       updateOrderStatus(selectedOrder.id, { accepted_by_merchant: true });
//                       setSelectedOrder(null);
//                     }}
//                   >
//                     <Text style={styles.actionButtonText}>Accept Order</Text>
//                   </TouchableOpacity>
//                 )}

//                 {selectedOrder.accepted_by_merchant && !selectedOrder.order_ready && (
//                   <TouchableOpacity
//                     style={[styles.actionButton, styles.readyButton]}
//                     onPress={() => {
//                       updateOrderStatus(selectedOrder.id, { order_ready: true });
//                       setSelectedOrder(null);
//                     }}
//                   >
//                     <Text style={styles.actionButtonText}>Mark as Ready</Text>
//                   </TouchableOpacity>
//                 )}

//                 {selectedOrder.order_ready && !selectedOrder.handed_to_rider && (
//                   <TouchableOpacity
//                     style={[styles.actionButton, styles.handedButton]}
//                     onPress={() => {
//                       updateOrderStatus(selectedOrder.id, { handed_to_rider: true });
//                       setSelectedOrder(null);
//                     }}
//                   >
//                     <Text style={styles.actionButtonText}>Hand to Rider</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//             </View>
//           </ScrollView>
//         )}
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     margin: 16,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#e9ecef',
//   },
//   searchInput: {
//     flex: 1,
//     marginLeft: 12,
//     fontSize: 16,
//     color: '#333',
//   },
//   tabContainer: {
//     paddingHorizontal: 16,
//     marginBottom: 16,
//   },
//   tab: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     marginRight: 12,
//     backgroundColor: '#e9ecef',
//     borderRadius: 20,
//   },
//   tabText: {
//     fontSize: 14,
//     color: '#666',
//     fontWeight: '500',
//   },
//   activeTabText: {
//     color: 'white',
//     fontWeight: '600',
//   },
//   ordersList: {
//     flex: 1,
//     paddingHorizontal: 16,
//   },
//   ordersContent: {
//     paddingBottom: 20,
//   },
//   orderCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   orderHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   orderId: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//   },
//   statusBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   statusText: {
//     fontSize: 12,
//     color: 'white',
//     fontWeight: '500',
//   },
//   customerName: {
//     fontSize: 14,
//     fontWeight: '500',
//     color: '#333',
//     marginBottom: 4,
//   },
//   orderAddress: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 4,
//   },
//   orderDate: {
//     fontSize: 12,
//     color: '#999',
//     marginBottom: 4,
//   },
//   orderTotal: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#4CAF50',
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: '#666',
//     marginTop: 16,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 16,
//     color: '#666',
//     marginTop: 16,
//   },
//   modalContainer: {
//     flex: 1,
//     backgroundColor: 'white',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#e9ecef',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//   },
//   placeholder: {
//     width: 24,
//   },
//   orderDetail: {
//     padding: 20,
//   },
//   detailOrderId: {
//     fontSize: 20,
//     fontWeight: '700',
//     color: '#333',
//     marginBottom: 20,
//   },
//   detailSection: {
//     marginBottom: 20,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 8,
//   },
//   detailText: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 4,
//   },
//   actionButtons: {
//     marginTop: 20,
//   },
//   actionButton: {
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   acceptButton: {
//     backgroundColor: '#4CAF50',
//   },
//   readyButton: {
//     backgroundColor: '#FF9800',
//   },
//   handedButton: {
//     backgroundColor: '#2196F3',
//   },
//   actionButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

// export default MerchantOrders;


//version2

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Share,
  Platform,
  WebView
,} from 'react-native';
import { supabase } from '../../supabase'; // keep your existing RN-ready supabase client

// MerchantOrdersRN: React Native port of your MerchantOrders web component
const MerchantOrders = ({ merchantId = null, merchantLocation = '' }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentTab, setCurrentTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [htmlInvoice, setHtmlInvoice] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const formatInTimeZone = (isoString, options = {}) => {
    try {
      if (!isoString) return '';
      const normalized =
        typeof isoString === 'string' && /T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(isoString)
          ? `${isoString}Z`
          : isoString;
      const date = new Date(normalized);
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        ...options,
      }).format(date);
    } catch (e) {
      return new Date(isoString).toLocaleString();
    }
  };

  useEffect(() => {
    let channel = null;
    const fetchMerchantOrders = async () => {
      try {
        setLoading(true);

        // 1. merchant_products
        const { data: merchantProducts, error: mpError } = await supabase
          .from('merchant_products')
          .select('id')
          .eq('merchant_id', merchantId);
        if (mpError) throw mpError;
        let merchantProductIds = merchantProducts?.map((p) => p.id) || [];

        // 2. products assigned directly
        const { data: assignedProducts, error: apError } = await supabase
          .from('products')
          .select('id')
          .eq('merchant_id', merchantId);
        if (apError) throw apError;
        if (assignedProducts?.length) {
          const assignedIds = assignedProducts.map((p) => p.id);
          merchantProductIds = [...new Set([...merchantProductIds, ...assignedIds])];
        }

        // 3. fetch orders
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select(`*, users:user_email ( default_address, name, phone )`)
          .order('created_at', { ascending: false });
        if (ordersError) throw ordersError;
        if (!ordersData?.length) {
          setOrders([]);
          setLoading(false);
          return;
        }

        // 4. merchant_orders map
        const orderIds = ordersData.map((o) => o.id);
        let merchantOrdersMap = {};
        let allMerchantOrders = [];
        if (orderIds.length > 0) {
          const { data: merchantOrdersData, error: merchantOrdersError } = await supabase
            .from('merchant_orders')
            .select('order_id, merchant_id, created_at')
            .in('order_id', orderIds)
            .order('created_at', { ascending: true });
          if (!merchantOrdersError && merchantOrdersData) {
            allMerchantOrders = merchantOrdersData;
            merchantOrdersData.forEach((mo) => {
              if (!merchantOrdersMap[mo.order_id]) merchantOrdersMap[mo.order_id] = mo.merchant_id;
            });
          }
        }

        // 5. filter orders for this merchant
        const filteredOrders = [];
        for (const order of ordersData) {
          let orderItems = [];
          try {
            orderItems = Array.isArray(order.items)
              ? order.items
              : typeof order.items === 'string'
              ? JSON.parse(order.items)
              : [];
          } catch (e) {
            orderItems = [];
          }

          let primaryMerchantId = merchantOrdersMap[order.id];
          if (!primaryMerchantId) {
            const merchantProductCounts = {};
            orderItems.forEach((item) => {
              const itemMerchantId = item.merchant_id;
              if (itemMerchantId) {
                merchantProductCounts[itemMerchantId] = (merchantProductCounts[itemMerchantId] || 0) + (item.quantity || 0);
              }
            });
            const sortedMerchants = Object.entries(merchantProductCounts).sort(([, a], [, b]) => b - a);
            if (sortedMerchants.length > 0) primaryMerchantId = sortedMerchants[0][0];
          }

          const merchantOrderItems = orderItems.filter(
            (item) => merchantProductIds.includes(item.product_id) || item.merchant_id === merchantId
          );

          const orderAddress =
            typeof order.delivery_address === 'string'
              ? order.delivery_address.toLowerCase()
              : JSON.stringify(order.delivery_address || '').toLowerCase();

          const locationMatch = merchantLocation ? orderAddress.includes(merchantLocation.toLowerCase()) : false;
          const productMatch = merchantOrderItems.length > 0;

          if (locationMatch && productMatch) {
            filteredOrders.push({
              ...order,
              items: merchantOrderItems,
              merchantProductIds,
              currentMerchantId: merchantId,
              primaryMerchantId,
            });
          }
        }

        // 6. batch insert merchant_orders for assignments
        if (filteredOrders.length > 0) {
          try {
            const newAssignments = [];
            filteredOrders.forEach((order) => {
              const exists = allMerchantOrders?.some((mo) => mo.order_id === order.id && mo.merchant_id === merchantId);
              if (!exists) newAssignments.push({ merchant_id: merchantId, order_id: order.id, status: 'assigned' });
            });
            if (newAssignments.length > 0) await supabase.from('merchant_orders').insert(newAssignments);
          } catch (e) {
            console.warn('Could not insert merchant_orders assignments', e.message || e);
          }
        }

        setOrders(filteredOrders);
        setLoading(false);
      } catch (err) {
        console.warn('fetchMerchantOrders error', err.message || err);
        Alert.alert('Error', 'Something went wrong while fetching orders');
        setLoading(false);
      }
    };

    fetchMerchantOrders();

    // realtime subscription to orders table
    channel = supabase
      .channel('orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        // simple strategy: re-fetch on any change
        fetchMerchantOrders();
      })
      .subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [merchantLocation, merchantId]);

  const updateOrderStatus = async (orderId, updates) => {
    try {
      const { error } = await supabase.from('orders').update(updates).eq('id', orderId);
      if (error) throw error;
      // optimistic UI update
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder((s) => ({ ...s, ...updates }));
    } catch (error) {
      console.warn('updateOrderStatus error', error.message || error);
      Alert.alert('Error', 'Failed to update order');
    }
  };

  const cancelOrder = async () => {
    if (!cancelReason.trim()) {
      Alert.alert('Validation', 'Please provide a cancellation reason');
      return;
    }
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'Cancelled',
          cancelled_at: new Date().toISOString(),
          cancellation_reason: cancelReason,
          accepted_by_merchant: false,
          order_ready: false,
          handed_to_rider: false,
        })
        .eq('id', orderToCancel.id);
      if (error) throw error;
      setOrders((prev) => prev.map((o) => (o.id === orderToCancel.id ? { ...o, status: 'Cancelled', cancellation_reason: cancelReason, accepted_by_merchant: false, order_ready: false, handed_to_rider: false } : o)));
      setShowCancelDialog(false);
      setCancelReason('');
      setOrderToCancel(null);
    } catch (error) {
      console.warn('cancelOrder error', error.message || error);
      Alert.alert('Error', 'Failed to cancel order');
    }
  };

  const buildInvoiceHtml = (order) => {
    const subtotal = Array.isArray(order.items) ? order.items.reduce((s, it) => s + (it.price || 0) * (it.quantity || 0), 0) : 0;
    const discount = order.discount || 0;
    const isPrimaryMerchant = order.primaryMerchantId === order.currentMerchantId;
    const tax = isPrimaryMerchant ? (order.tax_amount || 0) : 0;
    const platformFee = isPrimaryMerchant ? (order.platform_fee || 0) : 0;
    const deliveryFee = order.delivery_fee || 0;
    const total = subtotal - discount + tax + platformFee + deliveryFee;

    const rows = Array.isArray(order.items)
      ? order.items.map((it) => `<tr><td>${it.product_name}</td><td>${it.quantity}</td><td>₹${it.price}</td><td>₹${(it.price || 0) * (it.quantity || 0)}</td></tr>`).join('')
      : '<tr><td colspan="4">No items</td></tr>';

    return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>body{font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;} table{width:100%;border-collapse:collapse}td,th{padding:8px;border:1px solid #ddd;text-align:left}</style>
</head>
<body>
<h2>INVOICE</h2>
<p>Order #${order.id.slice(0, 8)}</p>
<p>Date: ${formatInTimeZone(order.created_at, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</p>
<p>Customer: ${order.users?.name || order.user_email}</p>
<p>Address: ${order.users?.default_address || ''}</p>
<table>
<thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<table style="width:50%;margin-left:auto"> <tr><td>Subtotal</td><td>₹${subtotal.toFixed(2)}</td></tr>
<tr><td>Discount</td><td>-₹${discount.toFixed(2)}</td></tr>
<tr><td>Tax</td><td>₹${tax.toFixed(2)}</td></tr>
<tr class="total"><td>Total</td><td>₹${total.toFixed(2)}</td></tr>
</table>
</body>
</html>`;
  };

  const printInvoice = (order) => {
    // In React Native there isn't a built-in print like browser. You can:
    // 1) use react-native-webview to preview HTML and use react-native-print to print/share as PDF.
    // 2) use share API to share HTML/text or a generated PDF.
    // Here we show a WebView modal for preview and set htmlInvoice so user can use platform-specific printing libs.

    const html = buildInvoiceHtml(order);
    setHtmlInvoice(html);
    setShowInvoiceModal(true);
  };

  const filteredOrders = orders.filter((order) => {
    const searchMatch =
      (order.users?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.users?.phone || '').includes(searchTerm) ||
      (order.id || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (currentTab === 'pending') {
      return searchMatch && !order.accepted_by_merchant && order.status !== 'Cancelled';
    } else if (currentTab === 'preparing') {
      return searchMatch && order.accepted_by_merchant && !order.order_ready && order.status !== 'Cancelled';
    } else if (currentTab === 'ready') {
      return searchMatch && order.order_ready && !order.handed_to_rider && order.status !== 'Cancelled';
    } else if (currentTab === 'delivered') {
      return searchMatch && order.handed_to_rider && order.status !== 'Cancelled';
    } else if (currentTab === 'cancelled') {
      return searchMatch && order.status === 'Cancelled';
    }
    return searchMatch;
  });

  const getOrderCount = (status) => {
    if (status === 'pending') return orders.filter((order) => !order.accepted_by_merchant && order.status !== 'Cancelled').length;
    if (status === 'preparing') return orders.filter((order) => order.accepted_by_merchant && !order.order_ready && order.status !== 'Cancelled').length;
    if (status === 'ready') return orders.filter((order) => order.order_ready && !order.handed_to_rider && order.status !== 'Cancelled').length;
    if (status === 'delivered') return orders.filter((order) => order.handed_to_rider && order.status !== 'Cancelled').length;
    if (status === 'cancelled') return orders.filter((order) => order.status === 'Cancelled').length;
    return 0;
  };

  if (loading) return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator size="large" />
      <Text>Loading Orders...</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Cancel Dialog */}
      <Modal visible={showCancelDialog} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel Order #{orderToCancel?.id?.slice(0,8)}</Text>
            <Text>Please provide a reason for cancellation:</Text>
            <TextInput
              style={styles.textarea}
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline
            />
            <View style={styles.modalBtnsRow}>
              <TouchableOpacity style={styles.btn} onPress={() => { setShowCancelDialog(false); setCancelReason(''); setOrderToCancel(null); }}>
                <Text>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.confirmBtn]} onPress={cancelOrder}>
                <Text style={{ color: '#fff' }}>Confirm Cancellation</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Invoice preview modal (uses WebView) */}
      <Modal visible={showInvoiceModal} animationType="slide">
        <View style={{ flex: 1 }}>
          <View style={styles.invoiceHeader}>
            <TouchableOpacity onPress={() => setShowInvoiceModal(false)}>
              <Text style={{ color: '#007aff' }}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={async () => {
              // Share HTML as text (simple). For PDF/print install react-native-print or generate PDF on server.
              try {
                await Share.share({ message: htmlInvoice, title: 'Invoice' });
              } catch (e) { console.warn(e); }
            }}>
              <Text style={{ color: '#007aff' }}>Share</Text>
            </TouchableOpacity>
          </View>
          <WebView originWhitelist={["*"]} source={{ html: htmlInvoice }} style={{ flex: 1 }} />
        </View>
      </Modal>

      {/* Header & Search */}
      <View style={styles.headerRow}>
        <TextInput placeholder="Search by name, phone or order ID..." value={searchTerm} onChangeText={setSearchTerm} style={styles.searchInput} />
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {['pending','preparing','ready','delivered','cancelled'].map((tab) => (
          <TouchableOpacity key={tab} style={[styles.tabBtn, currentTab===tab && styles.tabActive]} onPress={() => setCurrentTab(tab)}>
            <Text style={currentTab===tab ? styles.tabTextActive : styles.tabText}>{tab.charAt(0).toUpperCase() + tab.slice(1)} ({getOrderCount(tab)})</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <View style={styles.noOrders}><Text>No orders found in this category</Text></View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.card, item.status==='Cancelled' && styles.cancelledCard]} onPress={() => setSelectedOrder(item)}>
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>#{item.id.slice(0,8)}</Text>
                <Text style={styles.statusBadge}>{item.status}</Text>
              </View>
              <Text style={styles.customerName}>{item.users?.name || item.user_email}</Text>
              <Text style={styles.orderTime}>{formatInTimeZone(item.created_at, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true })}</Text>
              <View style={styles.itemsPreview}>
                {Array.isArray(item.items) ? (
                  item.items.slice(0,2).map((it, idx) => (
                    <Text key={idx}>{it.product_name} × {it.quantity}</Text>
                  ))
                ) : <Text>Invalid items</Text>}
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Selected order detail (modal-like bottom sheet) */}
      <Modal visible={!!selectedOrder} animationType="slide">
        <View style={{ flex: 1 }}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => setSelectedOrder(null)}><Text style={{ color: '#007aff' }}>Close</Text></TouchableOpacity>
            <Text style={{ fontWeight: '600' }}>Order #{selectedOrder?.id?.slice(0,8)}</Text>
            <Text />
          </View>
          <ScrollView style={{ padding: 12 }}>
            {selectedOrder && (
              <>
                <View style={styles.detailRow}><Text style={styles.detailTitle}>{selectedOrder.users?.name || selectedOrder.user_email}</Text></View>
                <View style={styles.detailRow}><Text>Phone: {selectedOrder.users?.phone || 'Not provided'}</Text></View>
                <View style={styles.detailRow}><Text>Address: {selectedOrder.users?.default_address}</Text></View>

                <View style={{ marginTop: 12 }}>
                  <Text style={{ fontWeight: '600' }}>Items:</Text>
                  {Array.isArray(selectedOrder.items) ? selectedOrder.items.map((it, i) => (
                    <View key={i} style={styles.itemRow}><Text>{it.product_name}</Text><Text>×{it.quantity}</Text><Text>₹{(it.price||0)*(it.quantity||0)}</Text></View>
                  )) : <Text>Invalid items format</Text>}
                </View>

                {/* Summary */}
                <View style={styles.summaryCard}>
                  {( () => {
                    const subtotal = Array.isArray(selectedOrder.items) ? selectedOrder.items.reduce((s, it) => s + (it.price||0)*(it.quantity||0), 0) : 0;
                    const discount = selectedOrder.discount || 0;
                    const isPrimaryMerchant = selectedOrder.primaryMerchantId === selectedOrder.currentMerchantId;
                    const tax = isPrimaryMerchant ? (selectedOrder.tax_amount || 0) : 0;
                    const platformFee = isPrimaryMerchant ? (selectedOrder.platform_fee || 0) : 0;
                    const deliveryFee = selectedOrder.delivery_fee || 0;
                    const total = subtotal - discount + tax + deliveryFee + platformFee;
                    return (
                      <>
                        <View style={styles.summaryRow}><Text>Subtotal</Text><Text>₹{subtotal.toFixed(2)}</Text></View>
                        <View style={styles.summaryRow}><Text>Discount</Text><Text>-₹{discount.toFixed(2)}</Text></View>
                        <View style={styles.summaryRow}><Text>Total</Text><Text>₹{total.toFixed(2)}</Text></View>
                      </>
                    );
                  })() }
                </View>

                {/* Timeline actions */}
                {selectedOrder.status !== 'Cancelled' ? (
                  <View style={styles.timelineRow}>
                    <TouchableOpacity style={[styles.timelineBtn, selectedOrder.accepted_by_merchant && styles.completedBtn]} disabled={selectedOrder.accepted_by_merchant} onPress={() => updateOrderStatus(selectedOrder.id, { accepted_by_merchant: true })}>
                      <Text>{selectedOrder.accepted_by_merchant ? '✓' : 'Accept'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.timelineBtn, selectedOrder.order_ready && styles.completedBtn]} disabled={!selectedOrder.accepted_by_merchant || selectedOrder.order_ready} onPress={() => updateOrderStatus(selectedOrder.id, { order_ready: true })}>
                      <Text>{selectedOrder.order_ready ? '✓' : 'Mark Ready'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.timelineBtn, selectedOrder.handed_to_rider && styles.completedBtn]} disabled={!selectedOrder.order_ready || selectedOrder.handed_to_rider} onPress={() => updateOrderStatus(selectedOrder.id, { handed_to_rider: true, status: 'Shipped' })}>
                      <Text>{selectedOrder.handed_to_rider ? '✓' : 'Hand to Rider'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.timelineBtn, selectedOrder.status === 'Delivered' && styles.completedBtn]} disabled={!selectedOrder.handed_to_rider || selectedOrder.status === 'Delivered'} onPress={() => updateOrderStatus(selectedOrder.id, { status: 'Delivered' })}>
                      <Text>{selectedOrder.status === 'Delivered' ? '✓' : 'Mark Delivered'}</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.cancelledNotice}><Text>This order has been cancelled</Text><Text>Reason: {selectedOrder.cancellation_reason}</Text></View>
                )}

                <View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
                  {selectedOrder.status !== 'Cancelled' && (
                    <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={() => { setOrderToCancel(selectedOrder); setShowCancelDialog(true); }}>
                      <Text style={{ color: '#fff' }}>Cancel Order</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity style={[styles.btn, styles.printBtn]} onPress={() => printInvoice(selectedOrder)}>
                    <Text style={{ color: '#fff' }}>Preview Invoice</Text>
                  </TouchableOpacity>
                </View>

                <View style={{ marginTop: 16 }}>
                  <Text>Order Date: {formatInTimeZone(selectedOrder.created_at, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</Text>
                  <Text>Payment: {selectedOrder.payment_status || 'Unknown'}</Text>
                </View>

              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingScreen: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { padding: 8 },
  searchInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8 },
  tabsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 6 },
  tabBtn: { padding: 8 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#007aff' },
  tabText: { color: '#333' },
  tabTextActive: { color: '#007aff', fontWeight: '600' },
  noOrders: { padding: 20, alignItems: 'center' },
  card: { padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  cancelledCard: { backgroundColor: '#fff6f6' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  orderId: { fontWeight: '600' },
  statusBadge: { backgroundColor: '#eee', paddingHorizontal: 8, borderRadius: 6 },
  customerName: { marginTop: 6, fontSize: 16 },
  orderTime: { color: '#666', marginTop: 4 },
  itemsPreview: { marginTop: 8 },
  detailHeader: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailRow: { marginVertical: 4 },
  detailTitle: { fontSize: 18, fontWeight: '700' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryCard: { marginTop: 12, padding: 10, borderWidth: 1, borderColor: '#eee', borderRadius: 8 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  timelineRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  timelineBtn: { padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 },
  completedBtn: { backgroundColor: '#e6ffe6' },
  cancelledNotice: { padding: 12, backgroundColor: '#fff6f6', borderRadius: 6 },
  btn: { padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  confirmBtn: { backgroundColor: '#007aff', borderColor: '#007aff' },
  cancelBtn: { backgroundColor: '#ff3b30', borderColor: '#ff3b30' },
  printBtn: { backgroundColor: '#34c759', borderColor: '#34c759' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#fff', padding: 12, borderRadius: 8 },
  modalTitle: { fontWeight: '700', marginBottom: 8 },
  textarea: { borderWidth: 1, borderColor: '#ddd', height: 100, marginTop: 8, padding: 8, borderRadius: 6 },
  modalBtnsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  invoiceHeader: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

export default MerchantOrders;