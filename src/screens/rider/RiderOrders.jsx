// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   FlatList,
//   StyleSheet,
//   Alert,
//   ActivityIndicator,
//   Modal,
//   RefreshControl,
//   Dimensions,
//   Platform,
//   Share,
// } from 'react-native';
// import { supabase } from '../../supabase';
// import Icon from 'react-native-vector-icons/Ionicons';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import { showMessage } from 'react-native-flash-message';
// import RNPrint from 'react-native-print';

// const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// const RiderOrders = ({ riderId, navigation }) => {
//   const [assignedOrders, setAssignedOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [currentTab, setCurrentTab] = useState('assigned');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [detailModalVisible, setDetailModalVisible] = useState(false);
//   const [actionLoading, setActionLoading] = useState(false);

//   useEffect(() => {
//     fetchAssignedOrders();
//     setupRealTimeUpdates();

//     return () => {
//       // Cleanup subscription
//       if (channel) {
//         supabase.removeChannel(channel);
//       }
//     };
//   }, [riderId]);

//   let channel = null;

//   const setupRealTimeUpdates = () => {
//     channel = supabase
//       .channel('rider_order_updates')
//       .on(
//         'postgres_changes',
//         {
//           event: '*',
//           schema: 'public',
//           table: 'order_riders',
//           filter: `rider_id=eq.${riderId}`,
//         },
//         (payload) => {
//           fetchAssignedOrders();
//         }
//       )
//       .subscribe();
//   };

//   const fetchAssignedOrders = async () => {
//     try {
//       setLoading(true);

//       // First get the order_riders entries
//       const { data: riderAssignments, error: riderError } = await supabase
//         .from('order_riders')
//         .select('*')
//         .eq('rider_id', riderId);

//       if (riderError) {
//         console.error('Error fetching rider assignments:', riderError);
//         showMessage({
//           message: 'Failed to load rider assignments',
//           type: 'danger',
//         });
//         return;
//       }

//       // Then get the orders for those order IDs
//       const orderIds = riderAssignments.map(assignment => assignment.order_id);

//       if (orderIds.length === 0) {
//         setAssignedOrders([]);
//         return;
//       }

//       const { data: ordersData, error: ordersError } = await supabase
//         .from('orders')
//         .select('*, users:user_email (name, phone, default_address)')
//         .in('id', orderIds);

//       if (ordersError) {
//         console.error('Error fetching orders:', ordersError);
//         showMessage({
//           message: 'Failed to load orders',
//           type: 'danger',
//         });
//         return;
//       }

//       // Combine the data
//       const validOrders = riderAssignments.map((assignment) => {
//         const order = ordersData.find(o => o.id === assignment.order_id);
//         return order ? {
//           ...order,
//           riderAssignment: assignment
//         } : null;
//       }).filter(Boolean);

//       setAssignedOrders(validOrders);
//     } catch (error) {
//       console.error('Error in fetchAssignedOrders:', error);
//       showMessage({
//         message: 'Failed to load orders',
//         type: 'danger',
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onRefresh = useCallback(async () => {
//     setRefreshing(true);
//     await fetchAssignedOrders();
//     setRefreshing(false);
//   }, []);

//   const updateOrderStatus = async (orderId, updates) => {
//     try {
//       setActionLoading(true);

//       const { error } = await supabase
//         .from('orders')
//         .update(updates)
//         .eq('id', orderId);

//       if (error) throw error;

//       showMessage({
//         message: 'Order status updated successfully!',
//         type: 'success',
//       });

//       setAssignedOrders(
//         assignedOrders.map((order) =>
//           order.id === orderId ? { ...order, ...updates } : order
//         )
//       );

//       // Update selected order if it's the same
//       if (selectedOrder?.id === orderId) {
//         setSelectedOrder({ ...selectedOrder, ...updates });
//       }
//     } catch (error) {
//       console.error('Error updating order:', error);
//       showMessage({
//         message: 'Failed to update order status',
//         type: 'danger',
//       });
//     } finally {
//       setActionLoading(false);
//     }
//   };

//   const handlePickupOrder = (orderId) => {
//     Alert.alert(
//       'Confirm Pickup',
//       'Mark this order as picked up?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Confirm',
//           onPress: () => updateOrderStatus(orderId, { 
//             handed_to_rider: true,
//             status: 'Out for Delivery' 
//           }),
//         },
//       ]
//     );
//   };

//   const handleDeliverOrder = (orderId) => {
//     Alert.alert(
//       'Confirm Delivery',
//       'Mark this order as delivered?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Confirm',
//           onPress: () => updateOrderStatus(orderId, { 
//             status: 'Delivered',
//             delivered_at: new Date().toISOString()
//           }),
//         },
//       ]
//     );
//   };

//   const filteredOrders = assignedOrders.filter((order) => {
//     const searchMatch =
//       order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       order.users?.phone?.includes(searchTerm) ||
//       order.id.toLowerCase().includes(searchTerm.toLowerCase());

//     if (currentTab === 'assigned') {
//       return searchMatch && !order.handed_to_rider && order.status !== 'Delivered';
//     } else if (currentTab === 'picked') {
//       return searchMatch && order.handed_to_rider && order.status !== 'Delivered';
//     } else if (currentTab === 'delivered') {
//       return searchMatch && order.status === 'Delivered';
//     }
//     return searchMatch;
//   });

//   const getOrderCount = (status) => {
//     if (status === 'assigned') {
//       return assignedOrders.filter((order) => !order.handed_to_rider && order.status !== 'Delivered').length;
//     } else if (status === 'picked') {
//       return assignedOrders.filter((order) => order.handed_to_rider && order.status !== 'Delivered').length;
//     } else if (status === 'delivered') {
//       return assignedOrders.filter((order) => order.status === 'Delivered').length;
//     }
//     return 0;
//   };

//   const getStatusBadgeStyle = (status) => {
//     switch (status?.toLowerCase()) {
//       case 'pending':
//         return [styles.statusBadge, styles.statusPending];
//       case 'shipped':
//       case 'out for delivery':
//         return [styles.statusBadge, styles.statusShipped];
//       case 'delivered':
//         return [styles.statusBadge, styles.statusDelivered];
//       case 'cancelled':
//         return [styles.statusBadge, styles.statusCancelled];
//       default:
//         return [styles.statusBadge, styles.statusPending];
//     }
//   };

//   const generateReceiptContent = (order) => {
//     const items = Array.isArray(order.items) ? order.items : [];
//     const itemsTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
//     const finalTotal = itemsTotal + (order.tax_amount || 0) + (order.delivery_fee || 0);

//     return `
// DELIVERY RECEIPT
// ================

// Order #${order.id.slice(0, 8)}

// Delivery Date: ${new Date().toLocaleString()}

// Customer: ${order.users?.name || order.user_email}
// Delivery Address: ${order.users?.default_address || 'N/A'}
// Phone: ${order.users?.phone || 'Not provided'}

// Status: ${order.status}

// ITEMS:
// ${items.map(item => 
//   `${item.product_name} x${item.quantity} - ₹${item.price * item.quantity}`
// ).join('\n') || 'No items'}

// SUMMARY:
// Subtotal: ₹${itemsTotal}
// Tax: ₹${order.tax_amount || 0}
// Delivery Fee: ₹${order.delivery_fee || 0}
// Total: ₹${finalTotal}

// Payment Status: ${order.payment_status || 'Unknown'}

// Customer Signature: _________________________

// Rider Signature: _________________________

// Thank you for choosing our service!
//     `;
//   };

//   const printDeliveryReceipt = async () => {
//     if (!selectedOrder) return;

//     try {
//       const receiptContent = generateReceiptContent(selectedOrder);

//       if (Platform.OS === 'android' || Platform.OS === 'ios') {
//         await RNPrint.print({
//           html: `<pre style="font-family: monospace; font-size: 12px; white-space: pre-wrap;">${receiptContent}</pre>`,
//         });
//       } else {
//         // Fallback: Share as text
//         await Share.share({
//           message: receiptContent,
//           title: `Receipt - Order #${selectedOrder.id.slice(0, 8)}`,
//         });
//       }
//     } catch (error) {
//       console.error('Print error:', error);
//       showMessage({
//         message: 'Failed to print receipt',
//         type: 'danger',
//       });
//     }
//   };

//   const openOrderDetail = (order) => {
//     setSelectedOrder(order);
//     setDetailModalVisible(true);
//   };

//   const closeOrderDetail = () => {
//     setDetailModalVisible(false);
//     setSelectedOrder(null);
//   };

//   const renderOrderCard = ({ item: order }) => (
//     <TouchableOpacity
//       style={styles.orderCard}
//       onPress={() => openOrderDetail(order)}
//       activeOpacity={0.7}
//     >
//       <View style={styles.cardHeader}>
//         <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
//         <View style={getStatusBadgeStyle(order.status)}>
//           <Text style={styles.statusText}>{order.status || 'Pending'}</Text>
//         </View>
//       </View>

//       <Text style={styles.customerName}>
//         {order.users?.name || order.user_email}
//       </Text>

//       <Text style={styles.orderTime}>
//         {new Date(order.created_at).toLocaleString()}
//       </Text>

//       <Text style={styles.deliveryAddress} numberOfLines={2}>
//         📍 {order.users?.default_address || 'Address not provided'}
//       </Text>

//       {order.users?.phone && (
//         <Text style={styles.phoneNumber}>
//           📞 {order.users.phone}
//         </Text>
//       )}

//       <View style={styles.orderItemsPreview}>
//         {Array.isArray(order.items) && order.items.slice(0, 2).map((item, index) => (
//           <Text key={index} style={styles.itemPreview}>
//             • {item.product_name} x{item.quantity}
//           </Text>
//         ))}
//         {Array.isArray(order.items) && order.items.length > 2 && (
//           <Text style={styles.moreItems}>
//             +{order.items.length - 2} more items
//           </Text>
//         )}
//       </View>

//       <View style={styles.orderFooter}>
//         <Text style={styles.orderTotal}>
//           ₹{order.total_price || 0}
//         </Text>

//         {currentTab === 'assigned' && !order.handed_to_rider && (
//           <TouchableOpacity
//             style={styles.actionButton}
//             onPress={(e) => {
//               e.stopPropagation();
//               handlePickupOrder(order.id);
//             }}
//           >
//             <Text style={styles.actionButtonText}>Pick Up</Text>
//           </TouchableOpacity>
//         )}

//         {currentTab === 'picked' && order.handed_to_rider && order.status !== 'Delivered' && (
//           <TouchableOpacity
//             style={[styles.actionButton, styles.deliverButton]}
//             onPress={(e) => {
//               e.stopPropagation();
//               handleDeliverOrder(order.id);
//             }}
//           >
//             <Text style={styles.actionButtonText}>Deliver</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       <View style={styles.progressIndicator}>
//         <View style={[styles.step, order.handed_to_rider && styles.stepCompleted]} />
//         <View style={[styles.step, order.status === 'Delivered' && styles.stepCompleted]} />
//       </View>
//     </TouchableOpacity>
//   );

//   const renderTabButton = (tabKey, title) => (
//     <TouchableOpacity
//       key={tabKey}
//       style={[
//         styles.tabButton,
//         currentTab === tabKey && styles.activeTab,
//         currentTab === tabKey && tabKey === 'assigned' && styles.statusPending,
//         currentTab === tabKey && tabKey === 'picked' && styles.statusShipped,
//         currentTab === tabKey && tabKey === 'delivered' && styles.statusDelivered,
//       ]}
//       onPress={() => setCurrentTab(tabKey)}
//     >
//       <Text style={[
//         styles.tabButtonText,
//         currentTab === tabKey && styles.activeTabText
//       ]}>
//         {title} ({getOrderCount(tabKey)})
//       </Text>
//     </TouchableOpacity>
//   );

//   if (loading && !refreshing) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#007bff" />
//         <Text style={styles.loadingText}>Loading orders...</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>Rider Orders</Text>
//         <TouchableOpacity
//           style={styles.refreshButton}
//           onPress={onRefresh}
//           disabled={refreshing}
//         >
//           <Icon 
//             name="refresh" 
//             size={24} 
//             color={refreshing ? "#ccc" : "#007bff"} 
//           />
//         </TouchableOpacity>
//       </View>

//       {/* Search Bar */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#666" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search by name, phone, or order ID..."
//           value={searchTerm}
//           onChangeText={setSearchTerm}
//           placeholderTextColor="#999"
//         />
//       </View>

//       {/* Tabs */}
//       <View style={styles.tabsContainer}>
//         {renderTabButton('assigned', 'Assigned')}
//         {renderTabButton('picked', 'Picked Up')}
//         {renderTabButton('delivered', 'Delivered')}
//       </View>

//       {/* Orders List */}
//       <FlatList
//         data={filteredOrders}
//         keyExtractor={(item) => item.id}
//         renderItem={renderOrderCard}
//         contentContainerStyle={styles.ordersList}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         ListEmptyComponent={
//           <View style={styles.emptyContainer}>
//             <Icon name="clipboard-outline" size={64} color="#ccc" />
//             <Text style={styles.emptyText}>
//               No orders found in this category
//             </Text>
//           </View>
//         }
//       />

//       {/* Order Detail Modal */}
//       <Modal
//         visible={detailModalVisible}
//         animationType="slide"
//         onRequestClose={closeOrderDetail}
//       >
//         <View style={styles.modalContainer}>
//           <ScrollView style={styles.modalContent}>
//             {selectedOrder && (
//               <>
//                 {/* Modal Header */}
//                 <View style={styles.modalHeader}>
//                   <TouchableOpacity
//                     style={styles.closeButton}
//                     onPress={closeOrderDetail}
//                   >
//                     <Icon name="close" size={24} color="#333" />
//                   </TouchableOpacity>
//                   <Text style={styles.modalTitle}>
//                     Order #{selectedOrder.id.slice(0, 8)}
//                   </Text>
//                   <View style={getStatusBadgeStyle(selectedOrder.status)}>
//                     <Text style={styles.statusText}>{selectedOrder.status}</Text>
//                   </View>
//                 </View>

//                 {/* Customer Info */}
//                 <View style={styles.customerInfo}>
//                   <Text style={styles.sectionTitle}>Customer Information</Text>
//                   <Text style={styles.customerName}>
//                     {selectedOrder.users?.name || selectedOrder.user_email}
//                   </Text>
//                   <Text style={styles.infoText}>
//                     📞 {selectedOrder.users?.phone || 'N/A'}
//                   </Text>
//                   <Text style={styles.infoText}>
//                     📍 {selectedOrder.users?.default_address || 'N/A'}
//                   </Text>
//                   <Text style={styles.infoText}>
//                     📅 {new Date(selectedOrder.created_at).toLocaleString()}
//                   </Text>
//                   <Text style={styles.infoText}>
//                     💳 {selectedOrder.payment_status || 'Pending'}
//                   </Text>
//                 </View>

//                 {/* Order Items */}
//                 {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 && (
//                   <View style={styles.orderItems}>
//                     <Text style={styles.sectionTitle}>Order Items</Text>
//                     {selectedOrder.items.map((item, index) => (
//                       <View key={index} style={styles.itemRow}>
//                         <Text style={styles.itemName}>{item.product_name}</Text>
//                         <Text style={styles.itemQty}>x{item.quantity}</Text>
//                         <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
//                       </View>
//                     ))}
//                   </View>
//                 )}

//                 {/* Order Summary */}
//                 <View style={styles.orderSummary}>
//                   <Text style={styles.sectionTitle}>Order Summary</Text>

//                   <View style={styles.summaryRow}>
//                     <Text style={styles.summaryLabel}>Subtotal:</Text>
//                     <Text style={styles.summaryValue}>
//                       ₹{Array.isArray(selectedOrder.items) 
//                         ? selectedOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
//                         : 0}
//                     </Text>
//                   </View>

//                   <View style={styles.summaryRow}>
//                     <Text style={styles.summaryLabel}>Tax:</Text>
//                     <Text style={styles.summaryValue}>₹{selectedOrder.tax_amount || 0}</Text>
//                   </View>

//                   <View style={styles.summaryRow}>
//                     <Text style={styles.summaryLabel}>Delivery Fee:</Text>
//                     <Text style={styles.summaryValue}>₹{selectedOrder.delivery_fee || 0}</Text>
//                   </View>

//                   <View style={[styles.summaryRow, styles.totalRow]}>
//                     <Text style={styles.totalLabel}>Total:</Text>
//                     <Text style={styles.totalValue}>₹{selectedOrder.total_price || 0}</Text>
//                   </View>
//                 </View>

//                 {/* Action Buttons */}
//                 <View style={styles.actionButtons}>
//                   {!selectedOrder.handed_to_rider && selectedOrder.status !== 'Delivered' && (
//                     <TouchableOpacity
//                       style={[styles.fullWidthButton, styles.pickupButton]}
//                       onPress={() => handlePickupOrder(selectedOrder.id)}
//                       disabled={actionLoading}
//                     >
//                       {actionLoading ? (
//                         <ActivityIndicator size="small" color="#fff" />
//                       ) : (
//                         <Text style={styles.fullWidthButtonText}>Mark as Picked Up</Text>
//                       )}
//                     </TouchableOpacity>
//                   )}

//                   {selectedOrder.handed_to_rider && selectedOrder.status !== 'Delivered' && (
//                     <TouchableOpacity
//                       style={[styles.fullWidthButton, styles.deliverButton]}
//                       onPress={() => handleDeliverOrder(selectedOrder.id)}
//                       disabled={actionLoading}
//                     >
//                       {actionLoading ? (
//                         <ActivityIndicator size="small" color="#fff" />
//                       ) : (
//                         <Text style={styles.fullWidthButtonText}>Mark as Delivered</Text>
//                       )}
//                     </TouchableOpacity>
//                   )}

//                   <TouchableOpacity
//                     style={[styles.fullWidthButton, styles.printButton]}
//                     onPress={printDeliveryReceipt}
//                   >
//                     <MaterialIcons name="print" size={20} color="#fff" />
//                     <Text style={styles.fullWidthButtonText}>Print Receipt</Text>
//                   </TouchableOpacity>
//                 </View>
//               </>
//             )}
//           </ScrollView>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingTop: 16,
//     paddingBottom: 8,
//     backgroundColor: '#fff',
//     elevation: 2,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTitle: {
//     flex: 1,
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   refreshButton: {
//     padding: 8,
//   },
//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     margin: 16,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     elevation: 1,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     height: 40,
//     fontSize: 16,
//     color: '#333',
//   },
//   tabsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     marginHorizontal: 16,
//     marginBottom: 8,
//   },
//   tabButton: {
//     flex: 1,
//     paddingVertical: 10,
//     marginHorizontal: 4,
//     borderRadius: 20,
//     backgroundColor: '#eee',
//     alignItems: 'center',
//   },
//   activeTab: {
//     backgroundColor: '#007bff',
//   },
//   tabButtonText: {
//     fontSize: 16,
//     color: '#333',
//     fontWeight: '500',
//   },
//   activeTabText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },
//   ordersList: {
//     paddingHorizontal: 12,
//     paddingBottom: 16,
//   },
//   orderCard: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 16,
//     marginVertical: 8,
//     elevation: 2,
//   },
//   cardHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 6,
//   },
//   orderId: {
//     fontWeight: 'bold',
//     fontSize: 16,
//     color: '#007bff',
//     marginRight: 8,
//   },
//   statusBadge: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginLeft: 'auto',
//   },
//   statusText: {
//     fontSize: 13,
//     fontWeight: 'bold',
//     color: '#fff',
//   },
//   statusPending: {
//     backgroundColor: '#ffc107',
//   },
//   statusShipped: {
//     backgroundColor: '#17a2b8',
//   },
//   statusDelivered: {
//     backgroundColor: '#28a745',
//   },
//   statusCancelled: {
//     backgroundColor: '#dc3545',
//   },
//   customerName: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 2,
//   },
//   orderTime: {
//     fontSize: 13,
//     color: '#666',
//     marginBottom: 2,
//   },
//   deliveryAddress: {
//     fontSize: 14,
//     color: '#555',
//     marginBottom: 2,
//   },
//   phoneNumber: {
//     fontSize: 14,
//     color: '#555',
//     marginBottom: 2,
//   },
//   orderItemsPreview: {
//     marginTop: 6,
//     marginBottom: 6,
//   },
//   itemPreview: {
//     fontSize: 13,
//     color: '#444',
//   },
//   moreItems: {
//     fontSize: 13,
//     color: '#888',
//     fontStyle: 'italic',
//   },
//   orderFooter: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 8,
//     justifyContent: 'space-between',
//   },
//   orderTotal: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#007bff',
//   },
//   actionButton: {
//     backgroundColor: '#007bff',
//     paddingVertical: 6,
//     paddingHorizontal: 16,
//     borderRadius: 20,
//     marginLeft: 8,
//   },
//   actionButtonText: {
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: 14,
//   },
//   deliverButton: {
//     backgroundColor: '#28a745',
//   },
//   progressIndicator: {
//     flexDirection: 'row',
//     marginTop: 10,
//     alignItems: 'center',
//     justifyContent: 'flex-start',
//   },
//   step: {
//     width: 16,
//     height: 16,
//     borderRadius: 8,
//     backgroundColor: '#eee',
//     marginRight: 8,
//   },
//   stepCompleted: {
//     backgroundColor: '#007bff',
//   },
//   loadingContainer: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#f8f9fa',
//   },
//   loadingText: {
//     marginTop: 12,
//     fontSize: 16,
//     color: '#666',
//   },
//   emptyContainer: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: 48,
//   },
//   emptyText: {
//     marginTop: 12,
//     fontSize: 16,
//     color: '#999',
//     textAlign: 'center',
//   },
//   modalContainer: {
//     flex: 1,
//     backgroundColor: '#fff',
//     paddingTop: Platform.OS === 'ios' ? 40 : 16,
//   },
//   modalContent: {
//     paddingHorizontal: 16,
//     paddingBottom: 24,
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   closeButton: {
//     padding: 8,
//     marginRight: 8,
//   },
//   modalTitle: {
//     flex: 1,
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   customerInfo: {
//     marginBottom: 16,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#007bff',
//     marginBottom: 6,
//   },
//   infoText: {
//     fontSize: 14,
//     color: '#555',
//     marginBottom: 2,
//   },
//   orderItems: {
//     marginBottom: 16,
//   },
//   itemRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 4,
//   },
//   itemName: {
//     fontSize: 14,
//     color: '#333',
//     flex: 2,
//   },
//   itemQty: {
//     fontSize: 14,
//     color: '#555',
//     flex: 1,
//     textAlign: 'center',
//   },
//   itemPrice: {
//     fontSize: 14,
//     color: '#007bff',
//     flex: 1,
//     textAlign: 'right',
//   },
//   orderSummary: {
//     marginBottom: 16,
//   },
//   summaryRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 4,
//   },
//   summaryLabel: {
//     fontSize: 14,
//     color: '#555',
//   },
//   summaryValue: {
//     fontSize: 14,
//     color: '#333',
//     fontWeight: 'bold',
//   },
//   totalRow: {
//     marginTop: 8,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//     paddingTop: 6,
//   },
//   totalLabel: {
//     fontSize: 16,
//     color: '#007bff',
//     fontWeight: 'bold',
//   },
//   totalValue: {
//     fontSize: 16,
//     color: '#007bff',
//     fontWeight: 'bold',
//   },
//   actionButtons: {
//     marginTop: 16,
//   },
//   fullWidthButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 12,
//     borderRadius: 24,
//     marginBottom: 10,
//   },
//   pickupButton: {
//     backgroundColor: '#007bff',
//   },
//   deliverButton: {
//     backgroundColor: '#28a745',
//   },
//   printButton: {
//     backgroundColor: '#17a2b8',
//   },
//   fullWidthButtonText: {
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: 16,
//     marginLeft: 8,
//   },
// });

// export default RiderOrders;


//Corrected Version
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
  FlatList,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { supabase } from "../../supabase";

const RiderOrders = ({ currentUser }) => {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentTab, setCurrentTab] = useState("assigned");
  const [searchTerm, setSearchTerm] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const channelRef = useRef(null);

  const riderId = currentUser?.id || currentUser?.unique_id;

  useEffect(() => {
    const fetchAssignedOrders = async () => {
      setLoading(true);

      try {
        const { data: riderAssignments, error: riderError } = await supabase
          .from("order_riders")
          .select("*")
          .eq("rider_id", riderId);

        if (riderError) {
          console.error("Error fetching rider assignments:", riderError);
          Alert.alert("Error", "Failed to load rider assignments");
          setLoading(false);
          return;
        }

        const orderIds = riderAssignments.map((assignment) => assignment.order_id);
        const { data: ordersData, error: ordersError } = await supabase
          .from("orders")
          .select("*, users:user_email (name, phone, default_address)")
          .in("id", orderIds);

        if (ordersError) {
          console.error("Error fetching orders:", ordersError);
          Alert.alert("Error", "Failed to load orders");
          setLoading(false);
          return;
        }

        const validOrders = riderAssignments
          .map((assignment) => {
            const order = ordersData.find((o) => o.id === assignment.order_id);
            return order
              ? {
                  ...order,
                  riderAssignment: assignment,
                }
              : null;
          })
          .filter(Boolean);

        setAssignedOrders(validOrders);
      } catch (error) {
        console.error("Fetch error:", error);
        Alert.alert("Error", "Failed to fetch orders");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    if (riderId) {
      fetchAssignedOrders();

      // Set up real-time updates
      channelRef.current = supabase
        .channel("rider_order_updates")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "order_riders",
            filter: `rider_id=eq.${riderId}`,
          },
          () => {
            fetchAssignedOrders();
          }
        )
        .subscribe();
    }

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [riderId]);

  const updateOrderStatus = async (orderId, updates) => {
    const order = assignedOrders.find((o) => o.id === orderId);
    if (order?.riderAssignment?.cancelled_by_rider) {
      Alert.alert("Error", "Cannot update status for a cancelled order");
      return;
    }

    try {
      // Auto-update payment_status when delivered
      if (updates.status === "Delivered") {
        updates.payment_status = "Paid";
      }

      const { error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", orderId);

      if (error) throw error;

      Alert.alert("Success", "Order status updated successfully!");
      setAssignedOrders(
        assignedOrders.map((order) =>
          order.id === orderId ? { ...order, ...updates } : order
        )
      );
    } catch (error) {
      console.error("Error updating order:", error);
      Alert.alert("Error", "Failed to update order status");
    }
  };

  const cancelOrderByRider = async (orderId, reason) => {
    try {
      const { error: riderError } = await supabase
        .from("order_riders")
        .update({
          cancelled_by_rider: true,
          cancellation_reason: reason,
        })
        .eq("rider_id", riderId)
        .eq("order_id", orderId);

      if (riderError) throw riderError;

      const { error: orderError } = await supabase
        .from("orders")
        .update({
          status: "Cancelled",
          cancellation_by: "rider",
          cancelled_at: new Date().toISOString(),
          cancellation_reason: reason,
        })
        .eq("id", orderId);

      if (orderError) throw orderError;

      Alert.alert("Success", "Order cancelled successfully!");

      setAssignedOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: "Cancelled",
                cancellation_by: "rider",
                riderAssignment: {
                  ...order.riderAssignment,
                  cancelled_by_rider: true,
                  cancellation_reason: reason,
                },
              }
            : order
        )
      );
      setSelectedOrder(null);
      setModalVisible(false);
    } catch (error) {
      console.error("Cancel error:", error.message);
      Alert.alert("Error", "Failed to cancel order");
    }
  };

  const handleCancelOrder = (orderId) => {
    Alert.prompt(
      "Cancel Order",
      "Enter cancellation reason:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: (reason) => {
            if (reason) cancelOrderByRider(orderId, reason);
          },
        },
      ],
      "plain-text"
    );
  };

  const filteredOrders = assignedOrders.filter((order) => {
    const searchMatch =
      order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.users?.phone?.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());

    if (currentTab === "assigned") {
      return (
        searchMatch &&
        !order.handed_to_rider &&
        order.status !== "Delivered" &&
        !order.riderAssignment.cancelled_by_rider
      );
    } else if (currentTab === "picked") {
      return (
        searchMatch &&
        order.handed_to_rider &&
        order.status !== "Delivered" &&
        !order.riderAssignment.cancelled_by_rider
      );
    } else if (currentTab === "delivered") {
      return searchMatch && order.status === "Delivered";
    } else if (currentTab === "cancelled") {
      return searchMatch && order.riderAssignment.cancelled_by_rider;
    }
    return searchMatch;
  });

  const getOrderCount = (status) => {
    if (status === "assigned") {
      return assignedOrders.filter(
        (order) =>
          !order.handed_to_rider &&
          order.status !== "Delivered" &&
          !order.riderAssignment.cancelled_by_rider
      ).length;
    } else if (status === "picked") {
      return assignedOrders.filter(
        (order) =>
          order.handed_to_rider &&
          order.status !== "Delivered" &&
          !order.riderAssignment.cancelled_by_rider
      ).length;
    } else if (status === "delivered") {
      return assignedOrders.filter((order) => order.status === "Delivered")
        .length;
    } else if (status === "cancelled") {
      return assignedOrders.filter(
        (order) => order.riderAssignment.cancelled_by_rider
      ).length;
    }
    return 0;
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return styles.statusPending;
      case 'shipped':
        return styles.statusShipped;
      case 'delivered':
        return styles.statusDelivered;
      case 'cancelled':
        return styles.statusCancelled;
      default:
        return styles.statusDefault;
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Trigger re-fetch by updating riderId dependency
  };

  const renderOrderItem = ({ item: order }) => (
    <TouchableOpacity
      style={[
        styles.orderCard,
        selectedOrder?.id === order.id && styles.selectedCard
      ]}
      onPress={() => {
        setSelectedOrder(order);
        setModalVisible(true);
      }}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, getStatusStyle(order.status)]}>
          <Text style={styles.statusText}>{order.status}</Text>
        </View>
      </View>
      
      <Text style={styles.customerName}>
        {order.users?.name || order.user_email}
      </Text>
      
      <Text style={styles.orderTime}>
        {new Date(order.created_at).toLocaleTimeString()}
      </Text>
      
      <Text style={styles.deliveryAddress}>
        📍 {order.users?.default_address}
      </Text>
      
      <View style={styles.itemsPreview}>
        {Array.isArray(order.items) ? (
          <>
            {order.items.slice(0, 2).map((item, index) => (
              <Text key={index} style={styles.itemText}>
                {item.product_name} × {item.quantity}
              </Text>
            ))}
            {order.items.length > 2 && (
              <Text style={styles.moreItems}>
                +{order.items.length - 2} more
              </Text>
            )}
          </>
        ) : (
          <Text>Invalid items</Text>
        )}
      </View>
      
      <Text style={styles.orderTotal}>₹{order.total_price}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading Assigned Orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛵 Rider Orders Dashboard</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by customer name, phone or order ID..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            currentTab === "assigned" && styles.activeTab,
            currentTab === "assigned" && styles.pendingTab
          ]}
          onPress={() => setCurrentTab("assigned")}
        >
          <Text style={[styles.tabText, currentTab === "assigned" && styles.activeTabText]}>
            Assigned ({getOrderCount("assigned")})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            currentTab === "picked" && styles.activeTab,
            currentTab === "picked" && styles.shippedTab
          ]}
          onPress={() => setCurrentTab("picked")}
        >
          <Text style={[styles.tabText, currentTab === "picked" && styles.activeTabText]}>
            Picked Up ({getOrderCount("picked")})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            currentTab === "delivered" && styles.activeTab,
            currentTab === "delivered" && styles.deliveredTab
          ]}
          onPress={() => setCurrentTab("delivered")}
        >
          <Text style={[styles.tabText, currentTab === "delivered" && styles.activeTabText]}>
            Delivered ({getOrderCount("delivered")})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            currentTab === "cancelled" && styles.activeTab,
            currentTab === "cancelled" && styles.cancelledTab
          ]}
          onPress={() => setCurrentTab("cancelled")}
        >
          <Text style={[styles.tabText, currentTab === "cancelled" && styles.activeTabText]}>
            Cancelled ({getOrderCount("cancelled")})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <View style={styles.noOrdersContainer}>
          <Text style={styles.noOrdersText}>No orders found in this category</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.ordersList}
        />
      )}

      {/* Order Detail Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        {selectedOrder && (
          <ScrollView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Order #{selectedOrder.id.slice(0, 8)}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.statusBadge, getStatusStyle(selectedOrder.status)]}>
              <Text style={styles.statusText}>{selectedOrder.status}</Text>
            </View>

            {/* Customer Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Information</Text>
              <Text style={styles.customerNameLarge}>
                {selectedOrder.users?.name || selectedOrder.user_email}
              </Text>
              <Text style={styles.customerDetail}>
                Phone: {selectedOrder.users?.phone || "N/A"}
              </Text>
              <Text style={styles.customerDetail}>
                Delivery Address: {selectedOrder.users?.default_address}
              </Text>
            </View>

            {/* Order Items */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Items:</Text>
              {Array.isArray(selectedOrder.items) ? (
                selectedOrder.items.map((item, index) => (
                  <View key={index} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.product_name}</Text>
                    <Text style={styles.itemQty}>× {item.quantity}</Text>
                    <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                  </View>
                ))
              ) : (
                <Text>Invalid items format</Text>
              )}
            </View>

            {/* Order Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              {(() => {
                const subtotal = Array.isArray(selectedOrder.items)
                  ? selectedOrder.items.reduce(
                      (sum, item) => sum + item.price * item.quantity,
                      0
                    )
                  : 0;

                const discount = selectedOrder.discount || 0;
                const tax = (subtotal - discount) * 0.05;
                const deliveryFee = selectedOrder.delivery_fee || 0;
                const platformFee = selectedOrder.platform_fee || 0;
                const total = subtotal - discount + tax + deliveryFee + platformFee;

                return (
                  <View style={styles.summaryContainer}>
                    <View style={styles.summaryRow}>
                      <Text>Subtotal:</Text>
                      <Text>₹{subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text>Discount:</Text>
                      <Text>-₹{discount.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text>Tax (5%):</Text>
                      <Text>₹{tax.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text>Delivery Fee:</Text>
                      <Text>₹{deliveryFee.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text>Platform Fee:</Text>
                      <Text>₹{platformFee.toFixed(2)}</Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                      <Text style={styles.totalText}>Total:</Text>
                      <Text style={styles.totalText}>₹{total.toFixed(2)}</Text>
                    </View>
                  </View>
                );
              })()}
            </View>

            {/* Cancellation Info */}
            {selectedOrder.riderAssignment.cancelled_by_rider && (
              <View style={styles.cancelInfoBox}>
                <Text style={styles.cancelTitle}>This order has been cancelled</Text>
                <Text style={styles.cancelReason}>
                  Reason: {selectedOrder.riderAssignment.cancellation_reason}
                </Text>
              </View>
            )}

            {/* Order Meta */}
            <View style={styles.section}>
              <Text style={styles.metaText}>
                Order Date: {new Date(selectedOrder.created_at).toLocaleString()}
              </Text>
              <Text style={styles.metaText}>
                Payment: {selectedOrder.payment_status || "Pending"}
              </Text>
            </View>

            {/* Action Buttons */}
            {!selectedOrder.riderAssignment.cancelled_by_rider && (
              <View style={styles.actionsContainer}>
                <View style={styles.timelineContainer}>
                  <TouchableOpacity
                    style={[
                      styles.timelineButton,
                      selectedOrder.handed_to_rider && styles.completedButton
                    ]}
                    onPress={() =>
                      updateOrderStatus(selectedOrder.id, {
                        handed_to_rider: true,
                        status: "Shipped",
                      })
                    }
                    disabled={selectedOrder.handed_to_rider}
                  >
                    <Text style={styles.timelineButtonText}>
                      {selectedOrder.handed_to_rider ? "✓ Picked Up" : "Pick Up Order"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.timelineButton,
                      selectedOrder.status === "Delivered" && styles.completedButton
                    ]}
                    onPress={() =>
                      updateOrderStatus(selectedOrder.id, {
                        status: "Delivered",
                      })
                    }
                    disabled={
                      !selectedOrder.handed_to_rider ||
                      selectedOrder.status === "Delivered"
                    }
                  >
                    <Text style={styles.timelineButtonText}>
                      {selectedOrder.status === "Delivered"
                        ? "✓ Delivered"
                        : "Mark Delivered"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.actionButtonsRow}>
                  <TouchableOpacity
                    style={styles.printButton}
                    onPress={() => Alert.alert("Print", "Print functionality not available in mobile app")}
                  >
                    <Text style={styles.printButtonText}>Print Receipt</Text>
                  </TouchableOpacity>

                  {selectedOrder.status !== "Delivered" && (
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => handleCancelOrder(selectedOrder.id)}
                    >
                      <Text style={styles.cancelButtonText}>Cancel Order</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    backgroundColor: "#fff",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#dee2e6",
  },
  tabsContainer: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  tabButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: "#f8f9fa",
  },
  activeTab: {
    backgroundColor: "#007bff",
  },
  pendingTab: {
    backgroundColor: "#ffc107",
  },
  shippedTab: {
    backgroundColor: "#17a2b8",
  },
  deliveredTab: {
    backgroundColor: "#28a745",
  },
  cancelledTab: {
    backgroundColor: "#dc3545",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#fff",
    fontWeight: "bold",
  },
  ordersList: {
    padding: 15,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedCard: {
    borderColor: "#007bff",
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  statusPending: {
    backgroundColor: "#ffc107",
  },
  statusShipped: {
    backgroundColor: "#17a2b8",
  },
  statusDelivered: {
    backgroundColor: "#28a745",
  },
  statusCancelled: {
    backgroundColor: "#dc3545",
  },
  statusDefault: {
    backgroundColor: "#6c757d",
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  customerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  orderTime: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  deliveryAddress: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  itemsPreview: {
    marginBottom: 10,
  },
  itemText: {
    fontSize: 14,
    color: "#444",
  },
  moreItems: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
    textAlign: "right",
  },
  noOrdersContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  noOrdersText: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 20,
    color: "#666",
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f8f9fa",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  customerNameLarge: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  customerDetail: {
    fontSize: 16,
    color: "#666",
    marginBottom: 5,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f8f9fa",
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  itemQty: {
    fontSize: 16,
    color: "#666",
    marginHorizontal: 10,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#28a745",
  },
  summaryContainer: {
    backgroundColor: "#f8f9fa",
    padding: 15,
    borderRadius: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  totalRow: {
    borderTopWidth: 2,
    borderTopColor: "#dee2e6",
    marginTop: 10,
    paddingTop: 10,
  },
  totalText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  cancelInfoBox: {
    backgroundColor: "#f8d7da",
    padding: 15,
    margin: 20,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#dc3545",
  },
  cancelTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#721c24",
    marginBottom: 5,
  },
  cancelReason: {
    fontSize: 14,
    color: "#721c24",
  },
  metaText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  actionsContainer: {
    padding: 20,
  },
  timelineContainer: {
    marginBottom: 20,
  },
  timelineButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  completedButton: {
    backgroundColor: "#28a745",
  },
  timelineButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  printButton: {
    backgroundColor: "#6c757d",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  printButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#dc3545",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default RiderOrders;
