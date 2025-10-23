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

//version2

// import React, { useState, useEffect, useMemo } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
//   StyleSheet,
//   Platform,
//   Linking,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import { supabase } from "../../supabase";

// const LICENCE_BUCKET = "licences";
// const PHOTO_BUCKET = "rider-photos";
// const NUMBERPLATE_BUCKET = "numberplate";

// const isUuid = (v) =>
//   typeof v === "string" &&
//   /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(
//     v
//   );

// const resolveRiderUUID = (riderObj) => {
//   if (!riderObj) return null;
//   return riderObj.id || riderObj.user?.id || riderObj.rider_id || null;
// };

// const RiderProfile = ({ currentUser, navigation }) => {
//   const [formData, setFormData] = useState({
//     name: "",
//     username: "",
//     password: "",
//     location: "",
//     vehicle_number: "",
//   });

//   const [licenceFile, setLicenceFile] = useState(null);
//   const [photoFile, setPhotoFile] = useState(null);
//   const [frontPlateFile, setFrontPlateFile] = useState(null);
//   const [backPlateFile, setBackPlateFile] = useState(null);

//   const [photoUrl, setPhotoUrl] = useState("");
//   const [licenceUrl, setLicenceUrl] = useState("");
//   const [frontPlateUrl, setFrontPlateUrl] = useState("");
//   const [backPlateUrl, setBackPlateUrl] = useState("");

//   const [uploading, setUploading] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [isEditing, setIsEditing] = useState(false);

//   const riderId = useMemo(() => resolveRiderUUID(currentUser), [currentUser]);

//   // Auto fetch location using React Native's geolocation (no extra packages)
//   useEffect(() => {
//     if (navigator.geolocation) {
//       navigator.geolocation.getCurrentPosition(
//         (position) => {
//           const { latitude, longitude } = position.coords;
//           setFormData((prev) => ({
//             ...prev,
//             location: `Lat: ${latitude}, Lon: ${longitude}`,
//           }));
//           console.log('Location fetched:', latitude, longitude);
//         },
//         (error) => {
//           console.warn("Location error:", error);
//           setFormData((prev) => ({
//             ...prev,
//             location: "Location not available",
//           }));
//         },
//         {
//           enableHighAccuracy: true,
//           timeout: 15000,
//           maximumAge: 10000,
//         }
//       );
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         location: "Geolocation not supported",
//       }));
//     }
//   }, []);

//   // Load current user data
//   useEffect(() => {
//     if (currentUser) {
//       setFormData((prev) => ({
//         ...prev,
//         name: currentUser.name || currentUser.username || "",
//         username: currentUser.username || "",
//         password: currentUser.password || "",
//         location: currentUser.location || prev.location,
//         vehicle_number: currentUser.vehicle_number || "",
//       }));
//       setPhotoUrl(currentUser.profilePhoto || "");
//     }
//   }, [currentUser]);

//   // Fetch profile from database
//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         if (!riderId || !isUuid(riderId)) {
//           setLoading(false);
//           return;
//         }

//         const { data, error } = await supabase
//           .from("rider_profiles")
//           .select("*")
//           .eq("rider_id", riderId)
//           .maybeSingle();

//         if (error) {
//           console.error("❌ Error fetching profile:", error);
//           setLoading(false);
//           return;
//         }

//         if (data) {
//           setFormData({
//             name: data.full_name || "",
//             username: data.username || "",
//             password: data.password || "",
//             location: data.location || "",
//             vehicle_number: data.vehicle_number || "",
//           });
//           setPhotoUrl(data.profile_photo_url || "");
//           setLicenceUrl(data.license_photo_url || "");
//           setFrontPlateUrl(data.front_number_plate_url || "");
//           setBackPlateUrl(data.back_number_plate_url || "");
//         }
//       } catch (err) {
//         console.error("❌ Error fetching profile:", err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProfile();
//   }, [riderId, currentUser]);

//   const handleChange = (name, value) => {
//     if (isEditing) {
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     }
//   };

//   const pickImage = (type) => {
//     if (!isEditing) return;

//     const options = {
//       mediaType: 'photo',
//       includeBase64: false,
//       maxHeight: 2000,
//       maxWidth: 2000,
//     };

//     ImagePicker.launchImageLibrary(options, (response) => {
//       if (response.didCancel || response.error) {
//         console.log('Image picker cancelled or error');
//         return;
//       }

//       if (response.assets && response.assets[0]) {
//         const asset = response.assets[0];
//         console.log('Image selected:', asset.fileName);
//         switch (type) {
//           case 'photo':
//             setPhotoFile(asset);
//             break;
//           case 'licence':
//             setLicenceFile(asset);
//             break;
//           case 'front':
//             setFrontPlateFile(asset);
//             break;
//           case 'back':
//             setBackPlateFile(asset);
//             break;
//         }
//       }
//     });
//   };

//   const uploadFileToSupabase = async (file, bucket) => {
//     try {
//       const safeFileName = `${Date.now()}_${file.fileName || 'image.jpg'}`.replace(/\s+/g, "_");
      
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error: uploadError } = await supabase.storage
//         .from(bucket)
//         .upload(safeFileName, blob);

//       if (uploadError) throw uploadError;

//       const { data: publicUrlData } = supabase.storage
//         .from(bucket)
//         .getPublicUrl(safeFileName);

//       return publicUrlData.publicUrl;
//     } catch (error) {
//       console.error("Upload error:", error);
//       throw error;
//     }
//   };

//   const handleSubmit = async () => {
//     setUploading(true);

//     try {
//       if (!riderId || !isUuid(riderId)) throw new Error("Invalid Rider UUID");

//       const { data: usernameCheck } = await supabase
//         .from("rider_profiles")
//         .select("id")
//         .eq("username", formData.username)
//         .neq("rider_id", riderId);

//       if (usernameCheck?.length > 0) {
//         Alert.alert("Error", "⚠️ Username already taken.");
//         setUploading(false);
//         return;
//       }

//       let licenceUrlNew = licenceUrl;
//       let profileUrlNew = photoUrl;
//       let frontPlateUrlNew = frontPlateUrl;
//       let backPlateUrlNew = backPlateUrl;

//       if (licenceFile)
//         licenceUrlNew = await uploadFileToSupabase(licenceFile, LICENCE_BUCKET);
//       if (photoFile)
//         profileUrlNew = await uploadFileToSupabase(photoFile, PHOTO_BUCKET);
//       if (frontPlateFile)
//         frontPlateUrlNew = await uploadFileToSupabase(frontPlateFile, NUMBERPLATE_BUCKET);
//       if (backPlateFile)
//         backPlateUrlNew = await uploadFileToSupabase(backPlateFile, NUMBERPLATE_BUCKET);

//       const { data: existingProfile } = await supabase
//         .from("rider_profiles")
//         .select("*")
//         .eq("rider_id", riderId)
//         .maybeSingle();

//       if (existingProfile) {
//         const { error } = await supabase
//           .from("rider_profiles")
//           .update({
//             full_name: formData.name,
//             username: formData.username,
//             password: formData.password,
//             location: formData.location,
//             vehicle_number: formData.vehicle_number,
//             license_photo_url: licenceUrlNew,
//             profile_photo_url: profileUrlNew,
//             front_number_plate_url: frontPlateUrlNew,
//             back_number_plate_url: backPlateUrlNew,
//           })
//           .eq("rider_id", riderId);

//         if (error) throw error;
//         Alert.alert("Success", "✅ Rider profile updated!");
//       } else {
//         if (!photoFile || !licenceFile || !frontPlateFile || !backPlateFile) {
//           throw new Error("Please upload all required files.");
//         }

//         const { error } = await supabase.from("rider_profiles").insert([
//           {
//             rider_id: riderId,
//             full_name: formData.name,
//             username: formData.username,
//             password: formData.password,
//             location: formData.location,
//             vehicle_number: formData.vehicle_number,
//             license_photo_url: licenceUrlNew,
//             profile_photo_url: profileUrlNew,
//             front_number_plate_url: frontPlateUrlNew,
//             back_number_plate_url: backPlateUrlNew,
//           },
//         ]);

//         if (error) throw error;
//         Alert.alert("Success", "✅ Rider profile created!");
//       }

//       setLicenceUrl(licenceUrlNew);
//       setPhotoUrl(profileUrlNew);
//       setFrontPlateUrl(frontPlateUrlNew);
//       setBackPlateUrl(backPlateUrlNew);

//       setIsEditing(false);
//     } catch (err) {
//       console.error("❌ Error saving rider:", err.message);
//       Alert.alert("Error", err.message || "Failed to save profile.");
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleLogout = () => {
//     Alert.alert(
//       "Logout",
//       "Are you sure you want to logout?",
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Logout",
//           style: "destructive",
//           onPress: () => {
//             if (navigation) {
//               navigation.reset({
//                 index: 0,
//                 routes: [{ name: 'Login' }],
//               });
//             }
//           },
//         },
//       ]
//     );
//   };

//   const openUrl = (url) => {
//     if (url) {
//       Linking.openURL(url);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#007bff" />
//         <Text style={styles.loadingText}>Loading profile...</Text>
//       </View>
//     );
//   }

//   if (!currentUser) {
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorText}>⚠️ No current rider selected.</Text>
//       </View>
//     );
//   }

//   if (!riderId || !isUuid(riderId)) {
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorText}>⚠️ Rider UUID missing or invalid.</Text>
//       </View>
//     );
//   }

//   return (
//     <ScrollView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         {isEditing ? (
//           <View style={styles.editHeader}>
//             <TouchableOpacity
//               style={styles.backButton}
//               onPress={() => setIsEditing(false)}
//             >
//               <Text style={styles.backButtonText}>← Back</Text>
//             </TouchableOpacity>
//             <Text style={styles.headerTitle}>Edit Profile</Text>
//           </View>
//         ) : (
//           <Text style={styles.headerTitle}>Rider Profile</Text>
//         )}

//         {!isEditing && (
//           <TouchableOpacity
//             style={styles.editButton}
//             onPress={() => setIsEditing(true)}
//           >
//             <Text style={styles.editButtonText}>✏️ Edit</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* Profile Photo */}
//       <View style={styles.photoSection}>
//         <TouchableOpacity
//           style={styles.photoButton}
//           onPress={() => pickImage('photo')}
//           disabled={!isEditing}
//         >
//           {photoFile ? (
//             <Image source={{ uri: photoFile.uri }} style={styles.profileImage} />
//           ) : photoUrl ? (
//             <Image source={{ uri: photoUrl }} style={styles.profileImage} />
//           ) : (
//             <View style={styles.photoPlaceholder}>
//               <Text style={styles.photoText}>📷 Upload Photo</Text>
//             </View>
//           )}
//         </TouchableOpacity>
//       </View>

//       {/* Form Fields */}
//       <View style={styles.form}>
//         <Text style={styles.label}>Full Name</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.name}
//           onChangeText={(value) => handleChange('name', value)}
//           editable={isEditing}
//           placeholder="Enter full name"
//         />

//         <Text style={styles.label}>Username</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.username}
//           onChangeText={(value) => handleChange('username', value)}
//           editable={isEditing}
//           placeholder="Enter username"
//         />

//         <Text style={styles.label}>Password</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.password}
//           onChangeText={(value) => handleChange('password', value)}
//           editable={isEditing}
//           secureTextEntry
//           placeholder="Enter password"
//         />

//         <Text style={styles.label}>Vehicle Number</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.vehicle_number}
//           onChangeText={(value) => handleChange('vehicle_number', value)}
//           editable={isEditing}
//           placeholder="Enter vehicle number"
//         />

//         <Text style={styles.label}>Location (Auto-detected)</Text>
//         <TextInput
//           style={[styles.input, styles.disabled]}
//           value={formData.location}
//           editable={false}
//           multiline
//           placeholder="Location will be auto-detected"
//         />

//         {/* File Upload Buttons */}
//         {isEditing && (
//           <View style={styles.uploadsSection}>
//             <Text style={styles.sectionTitle}>Required Documents</Text>
            
//             <TouchableOpacity
//               style={styles.uploadButton}
//               onPress={() => pickImage('licence')}
//             >
//               <Text style={styles.uploadText}>
//                 {licenceFile ? '✓ Licence Photo Selected' : '📄 Upload Driving Licence'}
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.uploadButton}
//               onPress={() => pickImage('front')}
//             >
//               <Text style={styles.uploadText}>
//                 {frontPlateFile ? '✓ Front Plate Selected' : '📄 Upload Front Number Plate'}
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.uploadButton}
//               onPress={() => pickImage('back')}
//             >
//               <Text style={styles.uploadText}>
//                 {backPlateFile ? '✓ Back Plate Selected' : '📄 Upload Back Number Plate'}
//               </Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* View existing files */}
//         <View style={styles.viewSection}>
//           {licenceUrl && (
//             <TouchableOpacity onPress={() => openUrl(licenceUrl)}>
//               <Text style={styles.viewLink}>👀 View Current Licence</Text>
//             </TouchableOpacity>
//           )}
//           {frontPlateUrl && (
//             <TouchableOpacity onPress={() => openUrl(frontPlateUrl)}>
//               <Text style={styles.viewLink}>👀 View Front Plate</Text>
//             </TouchableOpacity>
//           )}
//           {backPlateUrl && (
//             <TouchableOpacity onPress={() => openUrl(backPlateUrl)}>
//               <Text style={styles.viewLink}>👀 View Back Plate</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>

//       {/* Action Buttons */}
//       <View style={styles.actions}>
//         {isEditing && (
//           <TouchableOpacity
//             style={[styles.saveButton, uploading && styles.disabled]}
//             onPress={handleSubmit}
//             disabled={uploading}
//           >
//             <Text style={styles.saveButtonText}>
//               {uploading ? "💾 Saving..." : "💾 Save Profile"}
//             </Text>
//           </TouchableOpacity>
//         )}

//         <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
//           <Text style={styles.logoutButtonText}>🚪 Logout</Text>
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f5f5f5",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   loadingText: {
//     marginTop: 10,
//     fontSize: 16,
//     color: "#666",
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#d32f2f",
//     textAlign: "center",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     padding: 20,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   editHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   backButton: {
//     marginRight: 15,
//   },
//   backButtonText: {
//     fontSize: 16,
//     color: "#2196f3",
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//   },
//   editButton: {
//     backgroundColor: "#2196f3",
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },
//   editButtonText: {
//     color: "#fff",
//     fontSize: 14,
//   },
//   photoSection: {
//     alignItems: "center",
//     padding: 20,
//     backgroundColor: "#fff",
//   },
//   photoButton: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     overflow: "hidden",
//   },
//   profileImage: {
//     width: "100%",
//     height: "100%",
//   },
//   photoPlaceholder: {
//     width: "100%",
//     height: "100%",
//     backgroundColor: "#e0e0e0",
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: 50,
//   },
//   photoText: {
//     fontSize: 12,
//     color: "#666",
//     textAlign: "center",
//   },
//   form: {
//     padding: 20,
//   },
//   label: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#333",
//     marginBottom: 8,
//     marginTop: 15,
//   },
//   input: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#e0e0e0",
//     borderRadius: 8,
//     padding: 15,
//     fontSize: 16,
//   },
//   disabled: {
//     backgroundColor: "#f5f5f5",
//     color: "#999",
//   },
//   uploadsSection: {
//     marginTop: 20,
//     padding: 15,
//     backgroundColor: "#fff",
//     borderRadius: 10,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: "bold",
//     marginBottom: 15,
//     color: "#333",
//   },
//   uploadButton: {
//     backgroundColor: "#e3f2fd",
//     padding: 15,
//     borderRadius: 8,
//     marginBottom: 10,
//     alignItems: "center",
//   },
//   uploadText: {
//     color: "#1976d2",
//     fontSize: 14,
//   },
//   viewSection: {
//     marginTop: 15,
//   },
//   viewLink: {
//     color: "#2196f3",
//     fontSize: 14,
//     marginBottom: 10,
//     textDecorationLine: "underline",
//   },
//   actions: {
//     padding: 20,
//   },
//   saveButton: {
//     backgroundColor: "#4caf50",
//     padding: 15,
//     borderRadius: 8,
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//   },
//   logoutButton: {
//     backgroundColor: "#f44336",
//     padding: 15,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   logoutButtonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//   },
// });

// export default RiderProfile;

//version3
// // src/screens/rider/RiderProfile.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
//   StyleSheet,
//   Platform,
//   PermissionsAndroid,
//   Linking,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as ImagePicker from "react-native-image-picker";
// import { supabase } from "../../supabase";
// import { useNavigation, useRoute } from "@react-navigation/native";

// const LICENCE_BUCKET = "licences";
// const PHOTO_BUCKET = "rider-photos";
// const NUMBERPLATE_BUCKET = "numberplate";

// const isUuid = (v) =>
//   typeof v === "string" &&
//   /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(v);

// const resolveRiderUUID = (riderObj) => {
//   if (!riderObj) return null;
//   return riderObj.id || riderObj.user?.id || riderObj.rider_id || riderObj.unique_id || null;
// };

// const requestLocationPermissionAndroid = async () => {
//   try {
//     const granted = await PermissionsAndroid.request(
//       PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//       {
//         title: "Location permission",
//         message: "App needs access to your location to fill profile location.",
//         buttonPositive: "OK",
//       }
//     );
//     return granted === PermissionsAndroid.RESULTS.GRANTED;
//   } catch (err) {
//     console.warn(err);
//     return false;
//   }
// };

// const RiderProfile = () => {
//   const navigation = useNavigation();
//   const route = useRoute();

//   const [formData, setFormData] = useState({
//     name: "",
//     username: "",
//     password: "",
//     location: "",
//     vehicle_number: "",
//   });

//   const [licenceFile, setLicenceFile] = useState(null);
//   const [photoFile, setPhotoFile] = useState(null);
//   const [frontPlateFile, setFrontPlateFile] = useState(null);
//   const [backPlateFile, setBackPlateFile] = useState(null);

//   const [photoUrl, setPhotoUrl] = useState("");
//   const [licenceUrl, setLicenceUrl] = useState("");
//   const [frontPlateUrl, setFrontPlateUrl] = useState("");
//   const [backPlateUrl, setBackPlateUrl] = useState("");

//   const [uploading, setUploading] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [currentRider, setCurrentRider] = useState(null);
//   const [isEditing, setIsEditing] = useState(false);

//   // Load rider info from AsyncStorage
//   useEffect(() => {
//     const loadRider = async () => {
//       try {
//         const storedUsersJson = await AsyncStorage.getItem("userInfos");
//         const storedUsers = storedUsersJson ? JSON.parse(storedUsersJson) : {};
//         let rider = null;

//         if (route.params?.currentUser?.unique_id) {
//           rider = storedUsers[route.params.currentUser.unique_id];
//         }

//         if (!rider) {
//           const lastRiderId = await AsyncStorage.getItem("lastLoggedInRiderId");
//           if (lastRiderId) rider = storedUsers[lastRiderId];
//         }

//         if (!rider) {
//           setLoading(false);
//           return;
//         }

//         // ✅ FIXED — use backticks for template literals
//         const cachedUuidKey = `rider_profile_uuid_${rider.unique_id}`;
//         const cachedUuid =
//           (await AsyncStorage.getItem(cachedUuidKey)) ||
//           (await AsyncStorage.getItem("rider_profile_uuid"));

//         const merged = { ...rider };
//         if (!merged.id && cachedUuid) merged.id = cachedUuid;
//         if (!merged.rider_id && cachedUuid) merged.rider_id = cachedUuid;

//         setCurrentRider(merged);
//         await AsyncStorage.setItem("lastLoggedInRiderId", merged.unique_id || "");

//         setFormData((prev) => ({
//           ...prev,
//           name: merged.name || "",
//           username: merged.username || "",
//           password: merged.password || "",
//           location: merged.location || prev.location,
//           vehicle_number: merged.vehicle_number || "",
//         }));
//         setPhotoUrl(merged.profilePhoto || "");
//       } catch (err) {
//         console.error("Error loading rider from storage:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadRider();
//   }, [route.params]);

//   const riderId = useMemo(() => resolveRiderUUID(currentRider), [currentRider]);

//   // Fetch device location
//   useEffect(() => {
//     const getLocation = async () => {
//       try {
//         if (Platform.OS === "android") {
//           const ok = await requestLocationPermissionAndroid();
//           if (!ok) {
//             setFormData((p) => ({ ...p, location: "Location permission denied" }));
//             return;
//           }
//         }
//         navigator.geolocation.getCurrentPosition(
//           (position) => {
//             const { latitude, longitude } = position.coords;
//             setFormData((prev) => ({
//               ...prev,
//               location: `Lat: ${latitude}, Lon: ${longitude}`,
//             }));
//           },
//           (err) => {
//             console.warn("Location error:", err);
//             setFormData((prev) => ({
//               ...prev,
//               location: prev.location || "Location not available",
//             }));
//           },
//           { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
//         );
//       } catch (err) {
//         console.warn("getLocation exception:", err);
//         setFormData((prev) => ({
//           ...prev,
//           location: prev.location || "Location not available",
//         }));
//       }
//     };

//     getLocation();
//   }, []);

//   // Fetch profile from Supabase
//   useEffect(() => {
//     const fetchProfile = async () => {
//       setLoading(true);
//       try {
//         if (!riderId) {
//           setLoading(false);
//           return;
//         }

//         const { data, error } = await supabase
//           .from("rider_profiles")
//           .select("*")
//           .eq("rider_id", riderId)
//           .maybeSingle();

//         if (error) {
//           console.error("Error fetching profile:", error);
//           setLoading(false);
//           return;
//         }

//         if (data) {
//           setFormData({
//             name: data.full_name || "",
//             username: data.username || "",
//             password: data.password || "",
//             location: data.location || formData.location || "",
//             vehicle_number: data.vehicle_number || "",
//           });
//           setPhotoUrl(data.profile_photo_url || "");
//           setLicenceUrl(data.license_photo_url || "");
//           setFrontPlateUrl(data.front_number_plate_url || "");
//           setBackPlateUrl(data.back_number_plate_url || "");
//         }
//       } catch (err) {
//         console.error("Exception fetching profile:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProfile();
//   }, [riderId]);

//   const handleChange = (key, value) => {
//     if (!isEditing) return;
//     setFormData((prev) => ({ ...prev, [key]: value }));
//   };

//   const pickImage = async (type) => {
//     if (!isEditing) return;

//     const options = {
//       mediaType: "photo",
//       includeBase64: false,
//     };

//     ImagePicker.launchImageLibrary(options, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         console.warn("ImagePicker Error:", response.errorMessage || response.errorCode);
//         return;
//       }

//       const asset = response.assets && response.assets[0];
//       if (!asset) return;

//       switch (type) {
//         case "photo":
//           setPhotoFile(asset);
//           break;
//         case "licence":
//           setLicenceFile(asset);
//           break;
//         case "front":
//           setFrontPlateFile(asset);
//           break;
//         case "back":
//           setBackPlateFile(asset);
//           break;
//       }
//     });
//   };

//   const uploadFileToSupabase = async (file, bucket) => {
//     try {
//       // ✅ FIXED — use backticks for template literals
//       const fileName = (file.fileName || `image_${Date.now()}.jpg`).replace(/\s+/g, "_");
//       const safeName = `${Date.now()}_${fileName}`;

//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error: uploadError } = await supabase.storage
//         .from(bucket)
//         .upload(safeName, blob, { upsert: true });

//       if (uploadError) throw uploadError;

//       const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(safeName);
//       return publicUrlData.publicUrl;
//     } catch (err) {
//       console.error("Upload error:", err);
//       throw err;
//     }
//   };

//   const handleSubmit = async () => {
//     setUploading(true);
//     try {
//       if (!riderId) throw new Error("Invalid Rider ID");

//       const { data: usernameCheck } = await supabase
//         .from("rider_profiles")
//         .select("id")
//         .eq("username", formData.username)
//         .neq("rider_id", riderId);

//       if (usernameCheck?.length > 0) {
//         Alert.alert("Error", "Username already taken.");
//         setUploading(false);
//         return;
//       }

//       let licenceUrlNew = licenceUrl;
//       let profileUrlNew = photoUrl;
//       let frontPlateUrlNew = frontPlateUrl;
//       let backPlateUrlNew = backPlateUrl;

//       if (licenceFile) licenceUrlNew = await uploadFileToSupabase(licenceFile, LICENCE_BUCKET);
//       if (photoFile) profileUrlNew = await uploadFileToSupabase(photoFile, PHOTO_BUCKET);
//       if (frontPlateFile) frontPlateUrlNew = await uploadFileToSupabase(frontPlateFile, NUMBERPLATE_BUCKET);
//       if (backPlateFile) backPlateUrlNew = await uploadFileToSupabase(backPlateFile, NUMBERPLATE_BUCKET);

//       const { data: existingProfile } = await supabase
//         .from("rider_profiles")
//         .select("*")
//         .eq("rider_id", riderId)
//         .maybeSingle();

//       if (existingProfile) {
//         const { error } = await supabase
//           .from("rider_profiles")
//           .update({
//             full_name: formData.name,
//             username: formData.username,
//             password: formData.password,
//             location: formData.location,
//             vehicle_number: formData.vehicle_number,
//             license_photo_url: licenceUrlNew,
//             profile_photo_url: profileUrlNew,
//             front_number_plate_url: frontPlateUrlNew,
//             back_number_plate_url: backPlateUrlNew,
//           })
//           .eq("rider_id", riderId);

//         if (error) throw error;
//         Alert.alert("Success", "Rider profile updated!");
//       } else {
//         const { error } = await supabase.from("rider_profiles").insert([
//           {
//             rider_id: riderId,
//             full_name: formData.name,
//             username: formData.username,
//             password: formData.password,
//             location: formData.location,
//             vehicle_number: formData.vehicle_number,
//             license_photo_url: licenceUrlNew,
//             profile_photo_url: profileUrlNew,
//             front_number_plate_url: frontPlateUrlNew,
//             back_number_plate_url: backPlateUrlNew,
//           },
//         ]);

//         if (error) throw error;
//         Alert.alert("Success", "Rider profile created!");
//       }

//       setLicenceUrl(licenceUrlNew);
//       setPhotoUrl(profileUrlNew);
//       setFrontPlateUrl(frontPlateUrlNew);
//       setBackPlateUrl(backPlateUrlNew);
//       setIsEditing(false);
//     } catch (err) {
//       console.error("Error saving rider:", err);
//       Alert.alert("Error", err.message || "Failed to save profile");
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleLogout = async () => {
//     await AsyncStorage.removeItem("lastLoggedInRiderId");
//     navigation.reset({ index: 0, routes: [{ name: "Login" }] });
//   };

//   const openUrl = (url) => {
//     if (!url) return;
//     Linking.openURL(url).catch((err) => console.warn("Couldn't open url:", err));
//   };

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" />
//         <Text style={{ marginTop: 10 }}>Loading profile...</Text>
//       </View>
//     );
//   }

//   if (!currentRider) {
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorText}>⚠ No current rider selected.</Text>
//       </View>
//     );
//   }

//   if (!riderId) {
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorText}>⚠ Rider ID missing or invalid.</Text>
//       </View>
//     );
//   }

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       <View style={styles.header}>
//         {isEditing ? (
//           <View style={{ flexDirection: "row", alignItems: "center" }}>
//             <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.backBtn}>
//               <Text>←</Text>
//             </TouchableOpacity>
//             <Text style={styles.headerTitle}>Edit Rider Profile</Text>
//           </View>
//         ) : (
//           <Text style={styles.headerTitle}>Rider Profile</Text>
//         )}

//         {!isEditing && (
//           <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
//             <Text style={{ color: "#fff" }}>✏ Edit</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       <View style={styles.photoSection}>
//         <TouchableOpacity onPress={() => pickImage("photo")} disabled={!isEditing}>
//           {photoFile ? (
//             <Image source={{ uri: photoFile.uri }} style={styles.profileImage} />
//           ) : photoUrl ? (
//             <Image source={{ uri: photoUrl }} style={styles.profileImage} />
//           ) : (
//             <View style={styles.photoPlaceholder}>
//               <Text>📷 Upload Photo</Text>
//             </View>
//           )}
//         </TouchableOpacity>
//       </View>

//       <View style={styles.form}>
//         <Text style={styles.label}>Full Name</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.name}
//           onChangeText={(v) => handleChange("name", v)}
//           editable={isEditing}
//           placeholder="Full Name"
//         />

//         <Text style={styles.label}>Username</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.username}
//           onChangeText={(v) => handleChange("username", v)}
//           editable={isEditing}
//           placeholder="Username"
//         />

//         <Text style={styles.label}>Password</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.password}
//           onChangeText={(v) => handleChange("password", v)}
//           editable={isEditing}
//           secureTextEntry
//           placeholder="Password"
//         />

//         <Text style={styles.label}>Vehicle Number</Text>
//         <TextInput
//           style={[styles.input, !isEditing && styles.disabled]}
//           value={formData.vehicle_number}
//           onChangeText={(v) => handleChange("vehicle_number", v)}
//           editable={isEditing}
//           placeholder="Vehicle Number"
//         />

//         <Text style={styles.label}>Location (Auto)</Text>
//         <TextInput
//           style={[styles.input, styles.disabled]}
//           value={formData.location}
//           editable={false}
//           multiline
//         />

//         {isEditing && (
//           <View style={styles.uploads}>
//             <Text style={styles.sectionTitle}>Documents</Text>

//             <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage("licence")}>
//               <Text>{licenceFile ? "✓ Licence Selected" : "📄 Upload Driving Licence"}</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage("front")}>
//               <Text>{frontPlateFile ? "✓ Front Plate Selected" : "📄 Upload Front Number Plate"}</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage("back")}>
//               <Text>{backPlateFile ? "✓ Back Plate Selected" : "📄 Upload Back Number Plate"}</Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         <View style={styles.viewLinks}>
//           {licenceUrl ? (
//             <TouchableOpacity onPress={() => openUrl(licenceUrl)}>
//               <Text style={styles.link}>👀 View Licence</Text>
//             </TouchableOpacity>
//           ) : null}
//           {frontPlateUrl ? (
//             <TouchableOpacity onPress={() => openUrl(frontPlateUrl)}>
//               <Text style={styles.link}>👀 View Front Plate</Text>
//             </TouchableOpacity>
//           ) : null}
//           {backPlateUrl ? (
//             <TouchableOpacity onPress={() => openUrl(backPlateUrl)}>
//               <Text style={styles.link}>👀 View Back Plate</Text>
//             </TouchableOpacity>
//           ) : null}
//         </View>

//         <View style={styles.actions}>
//           {isEditing && (
//             <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={uploading}>
//               <Text style={{ color: "#fff" }}>{uploading ? "Saving..." : "Save Profile"}</Text>
//             </TouchableOpacity>
//           )}

//           <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//             <Text style={{ color: "#fff" }}>🚪 Logout</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     paddingBottom: 40,
//     backgroundColor: "#f9fafb",
//   },
//   center: {
//     flex: 1,
//     height: "100%",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   errorText: { color: "#b00020", textAlign: "center" },
//   header: {
//     padding: 16,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#eee",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   backBtn: {
//     marginRight: 10,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//   },
//   editBtn: {
//     backgroundColor: "#4B9EFF",
//     paddingHorizontal: 16,
//     paddingVertical: 6,
//     borderRadius: 20,
//   },
//   photoSection: {
//     alignItems: "center",
//     marginTop: 16,
//   },
//   profileImage: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: "#ddd",
//   },
//   photoPlaceholder: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: "#e5e7eb",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   form: {
//     padding: 16,
//   },
//   label: {
//     marginTop: 12,
//     fontWeight: "600",
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     backgroundColor: "#fff",
//     padding: 10,
//     borderRadius: 8,
//     marginTop: 6,
//   },
//   disabled: {
//     backgroundColor: "#f3f4f6",
//   },
//   uploads: {
//     marginTop: 20,
//   },
//   sectionTitle: {
//     fontWeight: "700",
//     marginBottom: 8,
//   },
//   uploadBtn: {
//     borderWidth: 1,
//     borderColor: "#aaa",
//     padding: 10,
//     borderRadius: 8,
//     backgroundColor: "#fff",
//     marginTop: 8,
//   },
//   viewLinks: {
//     marginTop: 16,
//   },
//   link: {
//     color: "#2563eb",
//     textDecorationLine: "underline",
//     marginTop: 4,
//   },
//   actions: {
//     marginTop: 30,
//     gap: 10,
//   },
//   saveBtn: {
//     backgroundColor: "#10b981",
//     padding: 12,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   logoutBtn: {
//     backgroundColor: "#ef4444",
//     padding: 12,
//     borderRadius: 10,
//     alignItems: "center",
//   },
// });

// export default RiderProfile;

//version4
import React, { useState, useEffect, useCallback } from 'react';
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
} from 'react-native';
import { supabase } from '../../supabase';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { showMessage } from 'react-native-flash-message';
import RNPrint from 'react-native-print';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const RiderOrders = ({ riderId, navigation }) => {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentTab, setCurrentTab] = useState('assigned');
  const [searchTerm, setSearchTerm] = useState('');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  let channel = null;

  useEffect(() => {
    fetchAssignedOrders();
    setupRealTimeUpdates();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [riderId]);

  const setupRealTimeUpdates = () => {
    channel = supabase
      .channel('rider_order_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'order_riders',
          filter: `rider_id=eq.${riderId}`,
        },
        () => {
          fetchAssignedOrders();
        }
      )
      .subscribe();
  };

  const fetchAssignedOrders = async () => {
    try {
      setLoading(true);
      const { data: riderAssignments, error: riderError } = await supabase
        .from('order_riders')
        .select('*')
        .eq('rider_id', riderId);

      if (riderError) {
        console.error('Error fetching rider assignments:', riderError);
        showMessage({
          message: 'Failed to load rider assignments',
          type: 'danger',
        });
        return;
      }

      const orderIds = riderAssignments.map((assignment) => assignment.order_id);
      if (orderIds.length === 0) {
        setAssignedOrders([]);
        return;
      }

      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*, users:user_email (name, phone, default_address)')
        .in('id', orderIds);

      if (ordersError) {
        console.error('Error fetching orders:', ordersError);
        showMessage({
          message: 'Failed to load orders',
          type: 'danger',
        });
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
      console.error('Error in fetchAssignedOrders:', error);
      showMessage({
        message: 'Failed to load orders',
        type: 'danger',
      });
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
      const { error } = await supabase.from('orders').update(updates).eq('id', orderId);
      if (error) throw error;

      showMessage({
        message: 'Order status updated successfully!',
        type: 'success',
      });

      setAssignedOrders(
        assignedOrders.map((order) =>
          order.id === orderId ? { ...order, ...updates } : order
        )
      );

      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, ...updates });
      }
    } catch (error) {
      console.error('Error updating order:', error);
      showMessage({
        message: 'Failed to update order status',
        type: 'danger',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handlePickupOrder = (orderId) => {
    Alert.alert('Confirm Pickup', 'Mark this order as picked up?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: () =>
          updateOrderStatus(orderId, {
            handed_to_rider: true,
            status: 'Out for Delivery',
          }),
      },
    ]);
  };

  const handleDeliverOrder = (orderId) => {
    Alert.alert('Confirm Delivery', 'Mark this order as delivered?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: () =>
          updateOrderStatus(orderId, {
            status: 'Delivered',
            delivered_at: new Date().toISOString(),
          }),
      },
    ]);
  };

  const filteredOrders = assignedOrders.filter((order) => {
    const searchMatch =
      order.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.users?.phone?.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());

    if (currentTab === 'assigned') {
      return searchMatch && !order.handed_to_rider && order.status !== 'Delivered';
    } else if (currentTab === 'picked') {
      return searchMatch && order.handed_to_rider && order.status !== 'Delivered';
    } else if (currentTab === 'delivered') {
      return searchMatch && order.status === 'Delivered';
    }
    return searchMatch;
  });

  const getOrderCount = (status) => {
    if (status === 'assigned') {
      return assignedOrders.filter(
        (order) => !order.handed_to_rider && order.status !== 'Delivered'
      ).length;
    } else if (status === 'picked') {
      return assignedOrders.filter(
        (order) => order.handed_to_rider && order.status !== 'Delivered'
      ).length;
    } else if (status === 'delivered') {
      return assignedOrders.filter((order) => order.status === 'Delivered').length;
    }
    return 0;
  };

  const getStatusBadgeStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return [styles.statusBadge, styles.statusPending];
      case 'shipped':
      case 'out for delivery':
        return [styles.statusBadge, styles.statusShipped];
      case 'delivered':
        return [styles.statusBadge, styles.statusDelivered];
      case 'cancelled':
        return [styles.statusBadge, styles.statusCancelled];
      default:
        return [styles.statusBadge, styles.statusPending];
    }
  };

  const generateReceiptContent = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const finalTotal = itemsTotal + (order.tax_amount || 0) + (order.delivery_fee || 0);

    const itemLines =
      items.length > 0
        ? items
            .map(
              (item) =>
                `${item.product_name} x${item.quantity} - ₹${item.price * item.quantity}`
            )
            .join('\n')
        : 'No items';

    return `
DELIVERY RECEIPT
================

Order #${order.id.slice(0, 8)}

Delivery Date: ${new Date().toLocaleString()}

Customer: ${order.users?.name || order.user_email}
Delivery Address: ${order.users?.default_address || 'N/A'}
Phone: ${order.users?.phone || 'Not provided'}

Status: ${order.status}

ITEMS:
${itemLines}

SUMMARY:
Subtotal: ₹${itemsTotal}
Tax: ₹${order.tax_amount || 0}
Delivery Fee: ₹${order.delivery_fee || 0}
Total: ₹${finalTotal}

Payment Status: ${order.payment_status || 'Unknown'}

Customer Signature: _________________________

Rider Signature: _________________________

Thank you for choosing our service!
    `;
  };

  const printDeliveryReceipt = async () => {
    if (!selectedOrder) return;

    try {
      const receiptContent = generateReceiptContent(selectedOrder);
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await RNPrint.print({
          html: `<pre style="font-family: monospace; font-size: 12px; white-space: pre-wrap;">${receiptContent}</pre>`,
        });
      } else {
        await Share.share({
          message: receiptContent,
          title: `Receipt - Order #${selectedOrder.id.slice(0, 8)}`,
        });
      }
    } catch (error) {
      console.error('Print error:', error);
      showMessage({
        message: 'Failed to print receipt',
        type: 'danger',
      });
    }
  };

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setDetailModalVisible(true);
  };

  const closeOrderDetail = () => {
    setDetailModalVisible(false);
    setSelectedOrder(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Rider Orders</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  headerText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  statusPending: { backgroundColor: '#ffcc00' },
  statusShipped: { backgroundColor: '#0099ff' },
  statusDelivered: { backgroundColor: '#00cc66' },
  statusCancelled: { backgroundColor: '#ff4444' },
});

export default RiderOrders;
