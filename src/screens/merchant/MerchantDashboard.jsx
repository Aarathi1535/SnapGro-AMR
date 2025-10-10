// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   Dimensions,
//   Platform,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   SafeAreaView,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import MerchantOrders from './MerchantOrders';
// // import { supabase } from '../supabase';

// const { width, height } = Dimensions.get('window');

// const MerchantDashboard = ({ route, navigation }) => {
//   const { userId } = route.params || {};
//   const [merchant, setMerchant] = useState(null);
//   const [activePage, setActivePage] = useState('dashboard');
//   const [loading, setLoading] = useState(true);
//   const [sidebarVisible, setSidebarVisible] = useState(false);

//   useEffect(() => {
//     const fetchMerchant = async () => {
//       try {
//         setLoading(true);
//         const { data, error } = await supabase
//           .from('platform_users')
//           .select('*')
//           .eq('unique_id', userId)
//           .eq('role', 'merchant')
//           .single();

//         if (error) {
//           console.error('Error fetching merchant:', error.message);
//           return;
//         }

//         if (data) {
//           setMerchant(data);
//           await AsyncStorage.setItem('merchantData', JSON.stringify(data));
//         }
//       } catch (err) {
//         console.error('Exception in fetchMerchant:', err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (userId) {
//       fetchMerchant();
//     }
//   }, [userId]);

//   const navigationItems = [
//     { id: 'dashboard', title: 'Dashboard', icon: 'dashboard', color: '#4CAF50' },
//     { id: 'orders', title: 'Orders', icon: 'shopping-cart', color: '#FF9800' },
//   ];

//   const renderSidebar = () => (
//     <Modal
//       visible={sidebarVisible}
//       animationType="slide"
//       transparent={true}
//       onRequestClose={() => setSidebarVisible(false)}
//     >
//       <View style={styles.sidebarOverlay}>
//         <View style={styles.sidebar}>
//           <View style={styles.sidebarHeader}>
//             <TouchableOpacity 
//               style={styles.closeButton}
//               onPress={() => setSidebarVisible(false)}
//             >
//               <Icon name="close" size={24} color="#333" />
//             </TouchableOpacity>
//             <View style={styles.merchantInfo}>
//               <View style={styles.avatarContainer}>
//                 <Text style={styles.avatarText}>
//                   {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
//                 </Text>
//               </View>
//               <Text style={styles.merchantName}>{merchant?.name || 'Merchant'}</Text>
//               <Text style={styles.merchantLocation}>{merchant?.location}</Text>
//             </View>
//           </View>

//           <ScrollView style={styles.sidebarContent}>
//             {navigationItems.map((item) => (
//               <TouchableOpacity
//                 key={item.id}
//                 style={[
//                   styles.sidebarItem,
//                   activePage === item.id && styles.sidebarItemActive
//                 ]}
//                 onPress={() => {
//                   setActivePage(item.id);
//                   setSidebarVisible(false);
//                 }}
//               >
//                 <Icon 
//                   name={item.icon} 
//                   size={24} 
//                   color={activePage === item.id ? '#fff' : item.color} 
//                 />
//                 <Text style={[
//                   styles.sidebarItemText,
//                   activePage === item.id && styles.sidebarItemTextActive
//                 ]}>
//                   {item.title}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );

//   const renderDashboard = () => (
//     <ScrollView style={styles.contentContainer}>
//       <View style={styles.welcomeSection}>
//         <Text style={styles.welcomeTitle}>Welcome, {merchant.name}! 👋</Text>
//       </View>

//       <View style={styles.infoCard}>
//         <View style={styles.cardHeader}>
//           <Icon name="store" size={24} color="#4CAF50" />
//           <Text style={styles.cardTitle}>Merchant Information</Text>
//         </View>
        
//         <View style={styles.infoRow}>
//           <Icon name="email" size={20} color="#666" />
//           <View style={styles.infoContent}>
//             <Text style={styles.infoLabel}>Email</Text>
//             <Text style={styles.infoValue}>{merchant.email}</Text>
//           </View>
//         </View>

//         <View style={styles.infoRow}>
//           <Icon name="location-on" size={20} color="#666" />
//           <View style={styles.infoContent}>
//             <Text style={styles.infoLabel}>Location</Text>
//             <Text style={styles.infoValue}>{merchant.location}</Text>
//           </View>
//         </View>

//         <View style={styles.statusContainer}>
//           <Icon name="check-circle" size={20} color="#4CAF50" />
//           <Text style={styles.statusText}>Ready to receive location-based orders</Text>
//         </View>
//       </View>
//     </ScrollView>
//   );

//   const renderPage = () => {
//     switch (activePage) {
//       case 'dashboard':
//         return renderDashboard();
//       case 'orders':
//         return <MerchantOrders merchantLocation={merchant.location} merchantId={merchant.id} />;
//       default:
//         return renderDashboard();
//     }
//   };

//   if (loading || !merchant) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4CAF50" />
//         <Text style={styles.loadingText}>Loading Merchant Dashboard...</Text>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity 
//           style={styles.menuButton}
//           onPress={() => setSidebarVisible(true)}
//         >
//           <Icon name="menu" size={24} color="#333" />
//         </TouchableOpacity>
        
//         <Text style={styles.headerTitle}>
//           {navigationItems.find(item => item.id === activePage)?.title || 'Dashboard'}
//         </Text>
        
//         <TouchableOpacity 
//           style={styles.profileButton}
//           onPress={() => setSidebarVisible(true)}
//         >
//           <Text style={styles.profileText}>
//             {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
//           </Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.mainContent}>
//         {renderPage()}
//       </View>

//       {renderSidebar()}
//     </SafeAreaView>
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
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e9ecef',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 3,
//   },
//   menuButton: { padding: 8 },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#333',
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   profileButton: {
//     backgroundColor: '#4CAF50',
//     borderRadius: 20,
//     width: 40,
//     height: 40,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   profileText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   mainContent: { flex: 1 },
//   contentContainer: {
//     flex: 1,
//     paddingHorizontal: 16,
//     paddingTop: 20,
//   },
//   welcomeSection: { marginBottom: 24 },
//   welcomeTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#333',
//     marginBottom: 4,
//   },
//   infoCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     padding: 20,
//     marginBottom: 24,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   cardHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginLeft: 8,
//   },
//   infoRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f1f1f1',
//   },
//   infoContent: { marginLeft: 12, flex: 1 },
//   infoLabel: { fontSize: 14, color: '#666' },
//   infoValue: {
//     fontSize: 16,
//     fontWeight: '500',
//     color: '#333',
//     marginTop: 2,
//   },
//   statusContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f8f9fa',
//     padding: 12,
//     borderRadius: 8,
//     marginTop: 16,
//   },
//   statusText: {
//     fontSize: 14,
//     color: '#4CAF50',
//     fontWeight: '500',
//     marginLeft: 8,
//   },
//   sidebarOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-start',
//   },
//   sidebar: {
//     backgroundColor: 'white',
//     width: width * 0.8,
//     maxWidth: 300,
//     height: '100%',
//     shadowColor: '#000',
//     shadowOffset: { width: 2, height: 0 },
//     shadowOpacity: 0.25,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   sidebarHeader: {
//     padding: 20,
//     borderBottomWidth: 1,
//     borderBottomColor: '#e9ecef',
//   },
//   closeButton: {
//     alignSelf: 'flex-end',
//     padding: 4,
//     marginBottom: 16,
//   },
//   merchantInfo: { alignItems: 'center' },
//   avatarContainer: {
//     backgroundColor: '#4CAF50',
//     borderRadius: 30,
//     width: 60,
//     height: 60,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   avatarText: {
//     color: 'white',
//     fontSize: 24,
//     fontWeight: '600',
//   },
//   merchantName: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   merchantLocation: { fontSize: 14, color: '#666' },
//   sidebarContent: { flex: 1, paddingVertical: 20 },
//   sidebarItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     marginHorizontal: 12,
//     borderRadius: 8,
//   },
//   sidebarItemActive: { backgroundColor: '#4CAF50' },
//   sidebarItemText: {
//     fontSize: 16,
//     color: '#333',
//     marginLeft: 12,
//   },
//   sidebarItemTextActive: { color: 'white' },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8f9fa',
//   },
//   loadingText: {
//     fontSize: 16,
//     color: '#666',
//     marginTop: 16,
//   },
// });

// export default MerchantDashboard;

// //version2
// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   Dimensions,
//   Platform,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   SafeAreaView,
//   Alert,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import MerchantOrders from './MerchantOrders';
// import { supabase } from '../../supabase';

// const { width } = Dimensions.get('window');

// const MerchantDashboard = ({ route, navigation }) => {
//   const { userId } = route.params || {};
//   const [merchant, setMerchant] = useState(null);
//   const [activePage, setActivePage] = useState('dashboard');
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [sidebarVisible, setSidebarVisible] = useState(false);

//   useEffect(() => {
//     const fetchMerchant = async () => {
//       try {
//         // Check if userId exists
//         if (!userId) {
//           console.warn('⚠️ No userId received in route params!');
//           setError('No user ID provided');
//           setLoading(false);
//           return;
//         }

//         setLoading(true);
//         setError(null);
//         console.log('🔍 Fetching merchant for userId:', userId);

//         // Try to get cached data first
//         const cachedData = await AsyncStorage.getItem('merchantData');
//         if (cachedData) {
//           const parsed = JSON.parse(cachedData);
//           if (parsed.unique_id === userId) {
//             console.log('📦 Using cached merchant data');
//             setMerchant(parsed);
//             setLoading(false);
//             // Still fetch fresh data in background
//           }
//         }

//         // Fetch from Supabase with timeout
//         const fetchPromise = supabase
//           .from('platform_users')
//           .select('*')
//           .eq('unique_id', userId)
//           .eq('role', 'merchant')
//           .single();

//         const timeoutPromise = new Promise((_, reject) =>
//           setTimeout(() => reject(new Error('Request timeout')), 10000)
//         );

//         const { data, error: supabaseError } = await Promise.race([
//           fetchPromise,
//           timeoutPromise,
//         ]);

//         if (supabaseError) {
//           console.error('❌ Supabase error:', supabaseError.message);
          
//           // Check if it's a "not found" error
//           if (supabaseError.code === 'PGRST116') {
//             setError(`No merchant found with ID: ${userId}`);
//           } else {
//             setError(`Database error: ${supabaseError.message}`);
//           }
          
//           // If we have cached data, keep using it
//           if (!merchant) {
//             setLoading(false);
//           }
//           return;
//         }

//         if (data) {
//           console.log('✅ Merchant data fetched:', data);
//           setMerchant(data);
//           await AsyncStorage.setItem('merchantData', JSON.stringify(data));
//           setError(null);
//         } else {
//           console.warn('⚠️ No merchant found for given userId.');
//           setError('Merchant profile not found');
//         }
//       } catch (err) {
//         console.error('❌ Exception in fetchMerchant:', err);
//         setError(`Failed to load: ${err.message}`);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMerchant();
//   }, [userId]);

//   const navigationItems = [
//     { id: 'dashboard', title: 'Dashboard', icon: 'dashboard', color: '#4CAF50' },
//     { id: 'orders', title: 'Orders', icon: 'shopping-cart', color: '#FF9800' },
//   ];

//   const handleRetry = () => {
//     setLoading(true);
//     setError(null);
//     // Trigger re-fetch by updating a dummy state or calling fetch directly
//     const fetchMerchant = async () => {
//       try {
//         if (!userId) {
//           setError('No user ID provided');
//           setLoading(false);
//           return;
//         }

//         const { data, error: supabaseError } = await supabase
//           .from('platform_users')
//           .select('*')
//           .eq('unique_id', userId)
//           .eq('role', 'merchant')
//           .single();

//         if (supabaseError) {
//           setError(`Database error: ${supabaseError.message}`);
//           setLoading(false);
//           return;
//         }

//         if (data) {
//           setMerchant(data);
//           await AsyncStorage.setItem('merchantData', JSON.stringify(data));
//           setError(null);
//         } else {
//           setError('Merchant profile not found');
//         }
//       } catch (err) {
//         setError(`Failed to load: ${err.message}`);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchMerchant();
//   };

//   const renderSidebar = () => (
//     <Modal
//       visible={sidebarVisible}
//       animationType="slide"
//       transparent={true}
//       onRequestClose={() => setSidebarVisible(false)}
//     >
//       <View style={styles.sidebarOverlay}>
//         <View style={styles.sidebar}>
//           <View style={styles.sidebarHeader}>
//             <TouchableOpacity
//               style={styles.closeButton}
//               onPress={() => setSidebarVisible(false)}
//             >
//               <Icon name="close" size={24} color="#333" />
//             </TouchableOpacity>

//             <View style={styles.merchantInfo}>
//               <View style={styles.avatarContainer}>
//                 <Text style={styles.avatarText}>
//                   {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
//                 </Text>
//               </View>
//               <Text style={styles.merchantName}>{merchant?.name || 'Merchant'}</Text>
//               <Text style={styles.merchantLocation}>{merchant?.location || 'Unknown'}</Text>
//             </View>
//           </View>

//           <ScrollView style={styles.sidebarContent}>
//             {navigationItems.map((item) => (
//               <TouchableOpacity
//                 key={item.id}
//                 style={[
//                   styles.sidebarItem,
//                   activePage === item.id && styles.sidebarItemActive,
//                 ]}
//                 onPress={() => {
//                   setActivePage(item.id);
//                   setSidebarVisible(false);
//                 }}
//               >
//                 <Icon
//                   name={item.icon}
//                   size={24}
//                   color={activePage === item.id ? '#fff' : item.color}
//                 />
//                 <Text
//                   style={[
//                     styles.sidebarItemText,
//                     activePage === item.id && styles.sidebarItemTextActive,
//                   ]}
//                 >
//                   {item.title}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );

//   const renderDashboard = () => (
//     <ScrollView style={styles.contentContainer}>
//       <View style={styles.welcomeSection}>
//         <Text style={styles.welcomeTitle}>
//           Welcome, {merchant?.name || 'Merchant'} 👋
//         </Text>
//       </View>

//       <View style={styles.infoCard}>
//         <View style={styles.cardHeader}>
//           <Icon name="store" size={24} color="#4CAF50" />
//           <Text style={styles.cardTitle}>Merchant Information</Text>
//         </View>

//         <View style={styles.infoRow}>
//           <Icon name="email" size={20} color="#666" />
//           <View style={styles.infoContent}>
//             <Text style={styles.infoLabel}>Email</Text>
//             <Text style={styles.infoValue}>{merchant?.email || 'N/A'}</Text>
//           </View>
//         </View>

//         <View style={styles.infoRow}>
//           <Icon name="location-on" size={20} color="#666" />
//           <View style={styles.infoContent}>
//             <Text style={styles.infoLabel}>Location</Text>
//             <Text style={styles.infoValue}>{merchant?.location || 'Not set'}</Text>
//           </View>
//         </View>

//         <View style={styles.statusContainer}>
//           <Icon name="check-circle" size={20} color="#4CAF50" />
//           <Text style={styles.statusText}>Ready to receive location-based orders</Text>
//         </View>
//       </View>
//     </ScrollView>
//   );

//   const renderPage = () => {
//     switch (activePage) {
//       case 'dashboard':
//         return renderDashboard();
//       case 'orders':
//         return (
//           <MerchantOrders
//             merchantLocation={merchant?.location}
//             merchantId={merchant?.id}
//           />
//         );
//       default:
//         return renderDashboard();
//     }
//   };

//   // Loading state
//   if (loading && !merchant) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4CAF50" />
//         <Text style={styles.loadingText}>Loading Merchant Dashboard...</Text>
//         <Text style={styles.debugText}>User ID: {userId || 'Not provided'}</Text>
//       </View>
//     );
//   }

//   // Error state
//   if (error && !merchant) {
//     return (
//       <View style={styles.loadingContainer}>
//         <Icon name="error-outline" size={64} color="#e74c3c" />
//         <Text style={styles.errorTitle}>Failed to Load</Text>
//         <Text style={styles.errorMessage}>{error}</Text>
//         <Text style={styles.debugText}>User ID: {userId || 'Not provided'}</Text>
        
//         <TouchableOpacity
//           onPress={handleRetry}
//           style={styles.retryButton}
//         >
//           <Icon name="refresh" size={20} color="white" />
//           <Text style={styles.retryButtonText}>Retry</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           onPress={() => navigation.navigate('UserLogin')}
//           style={styles.backButton}
//         >
//           <Text style={styles.backButtonText}>Go to Login</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   // No merchant found
//   if (!merchant) {
//     return (
//       <View style={styles.loadingContainer}>
//         <Icon name="store-mall-directory" size={64} color="#95a5a6" />
//         <Text style={styles.errorTitle}>Merchant Not Found</Text>
//         <Text style={styles.errorMessage}>
//           No merchant profile exists for this account.
//         </Text>
//         <TouchableOpacity
//           onPress={() => navigation.navigate('UserLogin')}
//           style={styles.retryButton}
//         >
//           <Text style={styles.retryButtonText}>Go to Login</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity
//           style={styles.menuButton}
//           onPress={() => setSidebarVisible(true)}
//         >
//           <Icon name="menu" size={24} color="#333" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>
//           {navigationItems.find((i) => i.id === activePage)?.title || 'Dashboard'}
//         </Text>

//         <TouchableOpacity
//           style={styles.profileButton}
//           onPress={() => setSidebarVisible(true)}
//         >
//           <Text style={styles.profileText}>
//             {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
//           </Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.mainContent}>{renderPage()}</View>
//       {renderSidebar()}
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f8f9fa' },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//     backgroundColor: '#f8f9fa',
//   },
//   loadingText: { 
//     marginTop: 16, 
//     color: '#666',
//     fontSize: 16,
//   },
//   debugText: {
//     marginTop: 8,
//     color: '#95a5a6',
//     fontSize: 12,
//     fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
//   },
//   errorTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#e74c3c',
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   errorMessage: {
//     fontSize: 14,
//     color: '#666',
//     textAlign: 'center',
//     marginBottom: 24,
//     paddingHorizontal: 20,
//   },
//   retryButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#4CAF50',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     marginTop: 8,
//   },
//   retryButtonText: {
//     color: 'white',
//     fontWeight: '600',
//     fontSize: 16,
//     marginLeft: 8,
//   },
//   backButton: {
//     marginTop: 12,
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//   },
//   backButtonText: {
//     color: '#4CAF50',
//     fontWeight: '500',
//     fontSize: 14,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#ddd',
//   },
//   headerTitle: { 
//     fontSize: 18, 
//     fontWeight: '600', 
//     color: '#333',
//     flex: 1,
//     textAlign: 'center',
//   },
//   menuButton: { padding: 5 },
//   profileButton: {
//     backgroundColor: '#4CAF50',
//     borderRadius: 20,
//     width: 40,
//     height: 40,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   profileText: { 
//     color: 'white', 
//     fontWeight: '600', 
//     fontSize: 16,
//   },
//   mainContent: { flex: 1 },
//   contentContainer: {
//     flex: 1,
//     paddingHorizontal: 16,
//     paddingTop: 20,
//   },
//   welcomeSection: { marginBottom: 24 },
//   welcomeTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#333',
//   },
//   infoCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     padding: 20,
//     marginBottom: 24,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   cardHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginLeft: 8,
//   },
//   infoRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f1f1f1',
//   },
//   infoContent: { marginLeft: 12, flex: 1 },
//   infoLabel: { fontSize: 14, color: '#666' },
//   infoValue: {
//     fontSize: 16,
//     fontWeight: '500',
//     color: '#333',
//     marginTop: 2,
//   },
//   statusContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f8f9fa',
//     padding: 12,
//     borderRadius: 8,
//     marginTop: 16,
//   },
//   statusText: {
//     fontSize: 14,
//     color: '#4CAF50',
//     fontWeight: '500',
//     marginLeft: 8,
//   },
//   sidebarOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.4)',
//     justifyContent: 'flex-start',
//   },
//   sidebar: {
//     width: width * 0.8,
//     height: '100%',
//     backgroundColor: 'white',
//   },
//   sidebarHeader: {
//     padding: 20,
//     borderBottomWidth: 1,
//     borderBottomColor: '#e9ecef',
//     paddingTop: 40,
//   },
//   closeButton: {
//     alignSelf: 'flex-end',
//     padding: 4,
//     marginBottom: 16,
//   },
//   merchantInfo: { alignItems: 'center' },
//   avatarContainer: {
//     backgroundColor: '#4CAF50',
//     borderRadius: 30,
//     width: 60,
//     height: 60,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   avatarText: {
//     color: 'white',
//     fontSize: 24,
//     fontWeight: '600',
//   },
//   merchantName: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   merchantLocation: { 
//     fontSize: 14, 
//     color: '#666',
//   },
//   sidebarContent: { flex: 1, paddingVertical: 20 },
//   sidebarItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 20,
//     marginHorizontal: 12,
//     borderRadius: 8,
//   },
//   sidebarItemText: { 
//     marginLeft: 10, 
//     fontSize: 16, 
//     color: '#333',
//   },
//   sidebarItemActive: { backgroundColor: '#4CAF50' },
//   sidebarItemTextActive: { color: '#fff' },
// });

// export default MerchantDashboard;

//version3
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { supabase } from "../../supabase";
import { useRoute } from "@react-navigation/native";
import MerchantOrders from "./MerchantOrders";
import ChatMerchant from "./ChatMerchant";
import AddProduct from "./AddProducts";
import UserLoginScreen  from "../admin/UserLoginScreen";

const { width } = Dimensions.get("window");

const MerchantDashboard = ({ navigation }) => {
  const route = useRoute();
  const { userId } = route.params || {};

  const [merchant, setMerchant] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  // Sidebar animation
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // const toggleSidebar = () => {
  //   if (sidebarOpen) {
  //     Animated.timing(sidebarAnim, {
  //       toValue: -width * 0.7,
  //       duration: 300,
  //       useNativeDriver: false,
  //     }).start(() => setSidebarOpen(false));
  //   } else {
  //     setSidebarOpen(true);
  //     Animated.timing(sidebarAnim, {
  //       toValue: 0,
  //       duration: 300,
  //       useNativeDriver: false,
  //     }).start();
  //   }
  // };
const toggleSidebar = () => {
  setSidebarOpen(!sidebarOpen);
};

// In your JSX, replace Animated.View with regular View
<View 
  style={[
    styles.sidebar, 
    { 
      left: sidebarOpen ? 0 : -width * 0.7,
      // Or use display property instead
      display: sidebarOpen ? 'flex' : 'none'
    }
  ]}
>
  {/* Sidebar content */}
</View>
  // Fetch merchant data
  useEffect(() => {
    const fetchMerchant = async () => {
      try {
        const { data, error } = await supabase
          .from("platform_merchants")
          .select("*")
          .eq("unique_id", userId)
          .eq("role", "merchant")
          .single();

        if (error) throw error;
        setMerchant(data);
      } catch (err) {
        console.error("Error fetching merchant:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchMerchant();
  }, [userId]);

  const menuItems = [
    { label: "Dashboard", page: "dashboard" },
    { label: "Orders", page: "orders" },
    { label: "Chat", page: "chat" },
    { label: "Add Product", page: "addProduct" },
    { label: "Logout", action: async () => await supabase.auth.signOut() },
  ];

  const handleMenuSelect = (item) => {
    toggleSidebar();
    if (item.action) {
      item.action();
    } else if (item.page) {
      setActivePage(item.page);
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <View style={styles.dashboardView}>
            <Text style={styles.welcome}>Welcome, {merchant.name}!</Text>
            <View style={styles.infoCard}>
              <Text>Email: {merchant.email}</Text>
              <Text>Location: {merchant.location}</Text>
              <Text style={styles.activeStatus}>
                You are ready to receive location-based orders.
              </Text>
            </View>
          </View>
        );
      case "orders":
        return (
          <MerchantOrders
            merchantLocation={merchant.location}
            merchantId={merchant.id}
          />
        );
      case "chat":
        return (
          <View style={{ flex: 1 }}>
            <ChatMerchant currentUser={merchant} />
          </View>
        );
      case "addProduct":
        return <AddProduct merchantId={merchant.id} />;
      case "logout":
        return <UserLoginScreen />;
      default:
        return null;
    }
  };

  if (loading)
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Loading Merchant Dashboard...</Text>
      </View>
    );

  if (!merchant)
    return (
      <View style={styles.loadingScreen}>
        <Text>No merchant found.</Text>
      </View>
    );
  
  return (
    <View style={styles.container}>
      {/* ✅ Hamburger Button */}
      <TouchableOpacity style={styles.hamburger} onPress={toggleSidebar}>
        <Text style={styles.hamburgerText}>☰</Text>
      </TouchableOpacity>

      {/* ✅ Sidebar */}
      {/* {sidebarOpen && (
        <Animated.View style={[styles.sidebar, { left: sidebarAnim }]}>
          <TouchableOpacity style={styles.closeButton} onPress={toggleSidebar}>
            <Text style={styles.closeText}>✖</Text>
          </TouchableOpacity>

          <FlatList
            data={menuItems}
            keyExtractor={(item, i) => i.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuSelect(item)}
              >
                <Text style={styles.menuText}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </Animated.View>
      )} */}
      
      {sidebarOpen && (
  <View style={[styles.sidebar, { left: 0 }]}>
    <TouchableOpacity style={styles.closeButton} onPress={toggleSidebar}>
      <Text style={styles.closeText}>✖</Text>
    </TouchableOpacity>

    <FlatList
      data={menuItems}
      keyExtractor={(item, i) => i.toString()}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => handleMenuSelect(item)}
        >
          <Text style={styles.menuText}>{item.label}</Text>
        </TouchableOpacity>
      )}
    />
  </View>
)}


      {/* ✅ Main Content */}
      <View style={styles.mainContent}>{renderPage()}</View>
    </View>
  );
};

export default MerchantDashboard;

// ✅ Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  hamburger: { position: "absolute", top: 40, left: 20, zIndex: 99 },
  hamburgerText: { fontSize: 28 },
  sidebar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: width * 0.7,
    backgroundColor: "#eee",
    paddingTop: 50,
    paddingHorizontal: 20,
    zIndex: 98,
  },
  closeButton: { alignSelf: "flex-end" },
  closeText: { fontSize: 22, fontWeight: "bold" },
  menuItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  menuText: { fontSize: 18 },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  dashboardView: { alignItems: "center" },
  welcome: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  infoCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    elevation: 3,
    width: "80%",
    alignItems: "center",
  },
  activeStatus: { color: "green", marginTop: 10 },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0, // Fixed position when open
    width: width * 0.7,
    height: '100%',
    backgroundColor: '#fff',
    zIndex: 1000,
    elevation: 10, // Shadow for Android
    paddingTop: 50,
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 15,
    marginRight: 10,
  },
  closeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  menuItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  menuText: {
    fontSize: 16,
    color: '#333',
  },
});