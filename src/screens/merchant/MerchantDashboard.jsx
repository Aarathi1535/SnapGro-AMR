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
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Platform,
  ScrollView,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MerchantOrders from './MerchantOrders';
import { supabase } from '../../supabase'; // ✅ make sure this path is correct!

const { width } = Dimensions.get('window');

const MerchantDashboard = ({ route, navigation }) => {
  const { userId } = route.params || {};
  const [merchant, setMerchant] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  useEffect(() => {
    const fetchMerchant = async () => {
      try {
        if (!userId) {
          console.warn('⚠️ No userId received in route params!');
          setLoading(false);
          return;
        }

        setLoading(true);
        console.log('Fetching merchant for userId:', userId);

        const { data, error } = await supabase
          .from('platform_users')
          .select('*')
          .eq('unique_id', userId)
          .eq('role', 'merchant')
          .single();

        if (error) {
          console.error('❌ Error fetching merchant:', error.message);
          setLoading(false);
          return;
        }

        if (data) {
          console.log('✅ Merchant data fetched:', data);
          setMerchant(data);
          await AsyncStorage.setItem('merchantData', JSON.stringify(data));
        } else {
          console.warn('⚠️ No merchant found for given userId.');
        }
      } catch (err) {
        console.error('❌ Exception in fetchMerchant:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMerchant();
  }, [userId]);

  const navigationItems = [
    { id: 'dashboard', title: 'Dashboard', icon: 'dashboard', color: '#4CAF50' },
    { id: 'orders', title: 'Orders', icon: 'shopping-cart', color: '#FF9800' },
  ];

  const renderSidebar = () => (
    <Modal
      visible={sidebarVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setSidebarVisible(false)}
    >
      <View style={styles.sidebarOverlay}>
        <View style={styles.sidebar}>
          <View style={styles.sidebarHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSidebarVisible(false)}
            >
              <Icon name="close" size={24} color="#333" />
            </TouchableOpacity>

            <View style={styles.merchantInfo}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
                </Text>
              </View>
              <Text style={styles.merchantName}>{merchant?.name || 'Merchant'}</Text>
              <Text style={styles.merchantLocation}>{merchant?.location || 'Unknown'}</Text>
            </View>
          </View>

          <ScrollView style={styles.sidebarContent}>
            {navigationItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.sidebarItem,
                  activePage === item.id && styles.sidebarItemActive,
                ]}
                onPress={() => {
                  setActivePage(item.id);
                  setSidebarVisible(false);
                }}
              >
                <Icon
                  name={item.icon}
                  size={24}
                  color={activePage === item.id ? '#fff' : item.color}
                />
                <Text
                  style={[
                    styles.sidebarItemText,
                    activePage === item.id && styles.sidebarItemTextActive,
                  ]}
                >
                  {item.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderDashboard = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>
          Welcome, {merchant?.name || 'Merchant'} 👋
        </Text>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.cardHeader}>
          <Icon name="store" size={24} color="#4CAF50" />
          <Text style={styles.cardTitle}>Merchant Information</Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="email" size={20} color="#666" />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{merchant?.email || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Icon name="location-on" size={20} color="#666" />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{merchant?.location || 'Not set'}</Text>
          </View>
        </View>

        <View style={styles.statusContainer}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.statusText}>Ready to receive location-based orders</Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return renderDashboard();
      case 'orders':
        return (
          <MerchantOrders
            merchantLocation={merchant?.location}
            merchantId={merchant?.id}
          />
        );
      default:
        return renderDashboard();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading Merchant Dashboard...</Text>
      </View>
    );
  }

  if (!merchant) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: '#e74c3c', fontSize: 16, marginBottom: 10 }}>
          Merchant not found.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('UserLogin')}
          style={{
            backgroundColor: '#4CAF50',
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontWeight: '600' }}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setSidebarVisible(true)}
        >
          <Icon name="menu" size={24} color="#333" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {navigationItems.find((i) => i.id === activePage)?.title || 'Dashboard'}
        </Text>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => setSidebarVisible(true)}
        >
          <Text style={styles.profileText}>
            {merchant?.name?.charAt(0)?.toUpperCase() || 'M'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.mainContent}>{renderPage()}</View>
      {renderSidebar()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { marginTop: 10, color: '#666' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  menuButton: { padding: 5 },
  profileButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileText: { color: 'white', fontWeight: '600', fontSize: 16 },
  mainContent: { flex: 1 },
  sidebarOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
  },
  sidebar: {
    width: width * 0.8,
    height: '100%',
    backgroundColor: 'white',
    paddingTop: 30,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  sidebarItemText: { marginLeft: 10, fontSize: 16, color: '#333' },
  sidebarItemActive: { backgroundColor: '#4CAF50' },
  sidebarItemTextActive: { color: '#fff' },
});

export default MerchantDashboard;
