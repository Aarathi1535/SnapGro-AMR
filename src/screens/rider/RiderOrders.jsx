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
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { supabase } from "../../supabase";

const RiderOrders = ({ riderId }) => {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef(null);

  // 🧠 Fetch orders assigned to the rider
  const fetchAssignedOrders = async () => {
    try {
      console.log("Fetching orders for rider:", riderId);
      if (!riderId) {
        console.warn("⚠️ Rider ID is undefined");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("order_riders")
        .select("*, orders(*, customers(*))")
        .eq("rider_id", riderId);

      if (error) throw error;

      const assignedOrdersData = (data || []).map((record) => ({
        id: record.orders.id,
        status: record.orders.status,
        items: record.orders.items,
        customer_name: record.orders.customers?.name,
        customer_phone: record.orders.customers?.phone,
        customer_address: record.orders.customers?.address,
        amount: record.orders.total_amount,
      }));

      setAssignedOrders(assignedOrdersData);
      console.log("✅ Orders fetched:", assignedOrdersData.length);
    } catch (err) {
      console.error("❌ Error fetching assigned orders:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 🔄 Set up Supabase realtime updates
  const setupRealTimeUpdates = () => {
    if (!riderId) return;

    console.log("🔔 Subscribing to real-time order updates...");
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
        (payload) => {
          console.log("🔁 Real-time update received:", payload);
          fetchAssignedOrders();
        }
      )
      .subscribe();
  };

  // 🧹 Cleanup subscription when unmounting
  useEffect(() => {
    fetchAssignedOrders();
    setupRealTimeUpdates();

    return () => {
      if (channelRef.current) {
        console.log("🧹 Removing Supabase channel...");
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [riderId]);

  const onRefresh = () => {
    console.log("🔃 Manual refresh triggered");
    setRefreshing(true);
    fetchAssignedOrders();
  };

  // Filter out cancelled orders
  const filteredOrders = assignedOrders.filter(
    (order) => order.status !== "cancelled"
  );

  // 🕐 Loading UI
  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#28a745" />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  // ❌ Empty state UI
  if (filteredOrders.length === 0) {
    return (
      <ScrollView
        contentContainerStyle={styles.centered}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.emptyText}>No orders assigned yet.</Text>
      </ScrollView>
    );
  }

  // ✅ Main Orders UI
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {filteredOrders.map((order) => (
        <View key={order.id} style={styles.orderCard}>
          <Text style={styles.orderId}>Order ID: {order.id}</Text>
          <Text style={styles.orderStatus}>Status: {order.status}</Text>
          <Text style={styles.orderItems}>Items: {order.items}</Text>
          <Text style={styles.customerInfo}>👤 {order.customer_name}</Text>
          <Text style={styles.customerInfo}>📞 {order.customer_phone}</Text>
          <Text style={styles.customerInfo}>🏠 {order.customer_address}</Text>
          <Text style={styles.amount}>💰 ₹{order.amount}</Text>

          <TouchableOpacity style={styles.viewButton}>
            <Text style={styles.viewButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
};

export default RiderOrders;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },
  emptyText: {
    fontSize: 18,
    color: "#888",
  },
  orderCard: {
    backgroundColor: "#f9f9f9",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  orderId: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
  },
  orderStatus: {
    color: "#007bff",
    marginTop: 4,
  },
  orderItems: {
    marginTop: 6,
    fontSize: 14,
    color: "#444",
  },
  customerInfo: {
    fontSize: 13,
    color: "#555",
    marginTop: 3,
  },
  amount: {
    marginTop: 8,
    fontWeight: "bold",
    color: "#28a745",
  },
  viewButton: {
    marginTop: 10,
    backgroundColor: "#28a745",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  viewButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
