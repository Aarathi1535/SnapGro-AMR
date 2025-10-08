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

// export default RiderOrders;
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  RefreshControl,
  Dimensions,
  Platform,
  Share,
} from "react-native";
import { supabase } from "../../supabase";
import Icon from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { showMessage } from "react-native-flash-message";
import RNPrint from "react-native-print";

const RiderProfile = ({ riderId, navigation }) => {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentTab, setCurrentTab] = useState("assigned");
  const [searchTerm, setSearchTerm] = useState("");
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  let channel = null;

  useEffect(() => {
    fetchAssignedOrders();
    subscribeToOrderUpdates();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [riderId]);

  const subscribeToOrderUpdates = () => {
    channel = supabase
      .channel("rider_order_updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "order_riders",
          filter: `rider_id=eq.${riderId}`,
        },
        () => fetchAssignedOrders()
      )
      .subscribe();
  };

  const fetchAssignedOrders = async () => {
    try {
      setLoading(true);
      const { data: riderAssignments, error: riderError } = await supabase
        .from("order_riders")
        .select("*")
        .eq("rider_id", riderId);

      if (riderError) throw riderError;

      const orderIds = riderAssignments.map((a) => a.order_id);

      if (!orderIds.length) {
        setAssignedOrders([]);
        return;
      }

      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*, users:user_email (name, phone, default_address)")
        .in("id", orderIds);

      if (ordersError) throw ordersError;

      const orders = riderAssignments
        .map((assignment) => {
          const order = ordersData.find((o) => o.id === assignment.order_id);
          return order ? { ...order, riderAssignment: assignment } : null;
        })
        .filter(Boolean);

      setAssignedOrders(orders);
    } catch (err) {
      console.error(err);
      showMessage({ message: "Failed to load orders", type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAssignedOrders();
    setRefreshing(false);
  }, []);

  const updateOrderStatus = async (orderId, updates) => {
    try {
      setActionLoading(true);
      const { error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", orderId);

      if (error) throw error;

      setAssignedOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, ...updates } : order))
      );

      if (selectedOrder?.id === orderId)
        setSelectedOrder({ ...selectedOrder, ...updates });

      showMessage({ message: "Order updated", type: "success" });
    } catch (err) {
      console.error(err);
      showMessage({ message: "Failed to update order", type: "danger" });
    } finally {
      setActionLoading(false);
    }
  };

  const handlePickupOrder = (orderId) => {
    Alert.alert("Confirm Pickup", "Mark this order as picked up?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: () =>
          updateOrderStatus(orderId, { handed_to_rider: true, status: "Out for Delivery" }),
      },
    ]);
  };

  const handleDeliverOrder = (orderId) => {
    Alert.alert("Confirm Delivery", "Mark this order as delivered?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: () =>
          updateOrderStatus(orderId, { status: "Delivered", delivered_at: new Date().toISOString() }),
      },
    ]);
  };

  const filteredOrders = assignedOrders.filter((order) => {
    const matches =
      order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.users?.phone?.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());

    if (currentTab === "assigned")
      return matches && !order.handed_to_rider && order.status !== "Delivered";
    if (currentTab === "picked")
      return matches && order.handed_to_rider && order.status !== "Delivered";
    if (currentTab === "delivered")
      return matches && order.status === "Delivered";

    return matches;
  });

  const getOrderCount = (tab) => {
    if (tab === "assigned")
      return assignedOrders.filter((o) => !o.handed_to_rider && o.status !== "Delivered").length;
    if (tab === "picked")
      return assignedOrders.filter((o) => o.handed_to_rider && o.status !== "Delivered").length;
    if (tab === "delivered")
      return assignedOrders.filter((o) => o.status === "Delivered").length;
    return 0;
  };

  const renderTabButton = (tabKey, title) => (
    <TouchableOpacity
      key={tabKey}
      style={[
        styles.tabButton,
        currentTab === tabKey && styles.activeTab,
      ]}
      onPress={() => setCurrentTab(tabKey)}
    >
      <Text style={styles.tabButtonText}>
        {title} ({getOrderCount(tabKey)})
      </Text>
    </TouchableOpacity>
  );

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setDetailModalVisible(true);
  };

  const closeOrderDetail = () => {
    setDetailModalVisible(false);
    setSelectedOrder(null);
  };

  const renderOrderCard = ({ item }) => (
    <TouchableOpacity style={styles.orderCard} onPress={() => openOrderDetail(item)}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{item.id.slice(0, 8)}</Text>
        <Text style={styles.status}>{item.status}</Text>
      </View>
      <Text>{item.users?.name}</Text>
      <Text>📍 {item.users?.default_address}</Text>
      <Text>📞 {item.users?.phone}</Text>
      <Text>₹{item.total_price}</Text>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Loading orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search orders..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {["assigned", "picked", "delivered"].map((tab) =>
          renderTabButton(tab, tab.charAt(0).toUpperCase() + tab.slice(1))
        )}
      </View>

      {/* Order List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderCard}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      {/* Order Detail Modal */}
      <Modal visible={detailModalVisible} animationType="slide" onRequestClose={closeOrderDetail}>
        <ScrollView style={styles.modal}>
          {selectedOrder && (
            <>
              <Text style={styles.modalTitle}>Order #{selectedOrder.id.slice(0, 8)}</Text>
              <Text>Status: {selectedOrder.status}</Text>
              <Text>Customer: {selectedOrder.users?.name}</Text>
              <Text>📞 {selectedOrder.users?.phone}</Text>
              <Text>📍 {selectedOrder.users?.default_address}</Text>
              <TouchableOpacity onPress={() => handlePickupOrder(selectedOrder.id)}>
                <Text>Mark as Picked Up</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDeliverOrder(selectedOrder.id)}>
                <Text>Mark as Delivered</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  searchContainer: { flexDirection: "row", alignItems: "center", padding: 5 },
  searchInput: { flex: 1, borderWidth: 1, padding: 5, borderRadius: 5 },
  tabs: { flexDirection: "row", justifyContent: "space-around", marginVertical: 10 },
  tabButton: { padding: 10 },
  activeTab: { borderBottomWidth: 2 },
  tabButtonText: { fontWeight: "bold" },
  orderCard: { padding: 10, borderWidth: 1, marginVertical: 5, borderRadius: 5 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  orderId: { fontWeight: "bold" },
  status: { color: "green" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  modal: { flex: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
});

export default RiderProfile;
