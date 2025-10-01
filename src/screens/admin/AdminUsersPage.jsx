import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // For back arrow icon
import AsyncStorage from '@react-native-async-storage/async-storage';
// Import your Supabase client
// import { supabase } from '../supabase';

const { width, height } = Dimensions.get('window');
const USERS_PER_PAGE = 12;

const AdminUsersPage = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState('light');
  const [currentPage, setCurrentPage] = useState(1);
  const [adminId, setAdminId] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchAdmin();
  }, []);

  // Get current logged-in admin unique id from AsyncStorage
  const fetchAdmin = async () => {
    try {
      const adminData = await AsyncStorage.getItem('adminInfos');
      if (!adminData) {
        console.error('No adminInfos found in AsyncStorage');
        return;
      }
      
      const parsed = JSON.parse(adminData);
      console.log('Fetched adminInfos from AsyncStorage:', parsed);
      
      // Convert object to array of admins
      const adminsArray = Object.values(parsed);
      if (adminsArray.length === 0) {
        console.error('No admin data found inside adminInfos object');
        return;
      }
      
      // Take the last admin or the first one
      const currentAdmin = adminsArray[adminsArray.length - 1];
      if (!currentAdmin?.uniqueid) {
        console.error('Current admin is invalid:', currentAdmin);
        return;
      }
      
      setAdminId(currentAdmin.uniqueid);
      console.log('Current admin:', currentAdmin);
    } catch (err) {
      console.error('Error fetching admin from AsyncStorage:', err);
    }
  };

  // Fetch all active users
  const fetchUsers = async () => {
    /* Uncomment when integrating with Supabase
    const { data, error } = await supabase.from('users').select('*');
    if (error) {
      console.error('Error fetching users:', error);
    } else {
      setUsers(data);
    }
    */
    
    // Mock data for testing
    setUsers([
      { id: 1, name: 'John Doe', email: 'john@example.com', phone: '1234567890', default_address: '123 Main St' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', default_address: '456 Oak Ave' },
    ]);
  };

  // Delete user - move to Archive with status inactive
  const deleteUser = async (id, email) => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!adminId) {
              Alert.alert('Error', 'Could not identify admin. Please log in again.');
              return;
            }

            /* Uncomment when integrating with Supabase
            // Fetch user details before deleting
            const { data: userData, error: fetchError } = await supabase
              .from('users')
              .select('*')
              .eq('id', id)
              .single();

            if (fetchError) {
              console.error('Error fetching user before delete:', fetchError);
              Alert.alert('Error', 'Could not fetch user details');
              return;
            }

            // Insert user details into Archive table
            const { error: ArchiveError } = await supabase.from('Archive').insert({
              id: userData.id,
              name: userData.name,
              email: userData.email,
              phone: userData.phone,
              default_address: userData.default_address,
              status: 'inactive',
              deleted_by_admin_id: adminId,
              deleted_at: new Date().toISOString(),
            });

            if (ArchiveError) {
              console.error('Error archiving user:', ArchiveError);
              Alert.alert('Error', 'Failed to Archive user');
              return;
            }

            // Delete user from users table
            const { error } = await supabase.from('users').delete().eq('id', id);
            if (error) {
              Alert.alert('Error', 'Failed to delete user');
              console.error(error);
            } else {
              Alert.alert('Success', 'User moved to Archive (inactive) by Admin');
              fetchUsers();
            }
            */
            
            // Mock deletion for testing
            setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
            Alert.alert('Success', 'User deleted successfully');
          },
        },
      ]
    );
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const filteredUsers = users.filter((user) =>
    [user.name, user.email, user.phone]
      .join(' ')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const indexOfLastUser = currentPage * USERS_PER_PAGE;
  const indexOfFirstUser = indexOfLastUser - USERS_PER_PAGE;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);

  const renderUserCard = ({ item: user }) => (
    <View style={[styles.userCard, theme === 'dark' && styles.userCardDark]}>
      <Text style={[styles.userName, theme === 'dark' && styles.textDark]}>
        {user.name || 'No Name'}
      </Text>
      
      <Text style={[styles.userDetail, theme === 'dark' && styles.textDark]}>
        <Text style={styles.label}>Email: </Text>
        {user.email}
      </Text>
      
      <Text style={[styles.userDetail, theme === 'dark' && styles.textDark]}>
        <Text style={styles.label}>Phone: </Text>
        {user.phone || 'N/A'}
      </Text>
      
      <Text style={[styles.userDetail, theme === 'dark' && styles.textDark]}>
        <Text style={styles.label}>Address: </Text>
        {user.default_address || 'N/A'}
      </Text>
      
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteUser(user.id, user.email)}
      >
        <Text style={styles.deleteBtnText}>Delete User</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPaginationButton = (pageNumber) => (
    <TouchableOpacity
      key={pageNumber}
      style={[
        styles.paginationBtn,
        currentPage === pageNumber && styles.activePage,
        theme === 'dark' && styles.paginationBtnDark,
      ]}
      onPress={() => setCurrentPage(pageNumber)}
    >
      <Text
        style={[
          styles.paginationText,
          currentPage === pageNumber && styles.activePageText,
          theme === 'dark' && styles.textDark,
        ]}
      >
        {pageNumber}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, theme === 'dark' && styles.containerDark]}>
      <StatusBar 
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme === 'dark' ? '#121212' : '#f8f9fa'}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme === 'dark' ? '#e9ecef' : '#343a40'} />
        </TouchableOpacity>
        
        <Text style={[styles.title, theme === 'dark' && styles.textDark]}>
          User Management Panel
        </Text>
        
        <TouchableOpacity style={styles.themeBtn} onPress={toggleTheme}>
          <Text style={styles.themeBtnText}>
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <TextInput
        style={[
          styles.searchInput,
          theme === 'dark' && styles.searchInputDark,
        ]}
        placeholder="Search by name, email, or phone..."
        placeholderTextColor={theme === 'dark' ? '#adb5bd' : '#6c757d'}
        value={searchTerm}
        onChangeText={(text) => {
          setSearchTerm(text);
          setCurrentPage(1);
        }}
      />

      {/* Users Grid */}
      {currentUsers.length === 0 ? (
        <View style={styles.noUsersContainer}>
          <Text style={[styles.noUsersText, theme === 'dark' && styles.textDark]}>
            No users found.
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentUsers}
          renderItem={renderUserCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={width > 768 ? 2 : 1}
          contentContainerStyle={styles.usersList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          {width > 480 ? (
            // Desktop pagination
            <View style={styles.paginationDesktop}>
              {Array.from({ length: totalPages }, (_, i) => renderPaginationButton(i + 1))}
            </View>
          ) : (
            // Mobile pagination
            <View style={styles.paginationMobile}>
              <TouchableOpacity
                style={[styles.paginationBtn, currentPage === 1 && styles.disabledBtn]}
                onPress={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
              >
                <Text style={styles.paginationText}>Prev</Text>
              </TouchableOpacity>
              
              <Text style={[styles.pageInfo, theme === 'dark' && styles.textDark]}>
                {currentPage} / {totalPages}
              </Text>
              
              <TouchableOpacity
                style={[styles.paginationBtn, currentPage === totalPages && styles.disabledBtn]}
                onPress={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <Text style={styles.paginationText}>Next</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
    paddingVertical: 10,
  },
  backBtn: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#343a40',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  textDark: {
    color: '#e9ecef',
  },
  themeBtn: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  themeBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 30,
  },
  searchInputDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
    color: '#e9ecef',
  },
  usersList: {
    paddingBottom: 20,
  },
  userCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    marginHorizontal: width > 768 ? 10 : 0,
    flex: width > 768 ? 0.48 : 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  userCardDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: 15,
  },
  userDetail: {
    fontSize: 15,
    color: '#343a40',
    marginBottom: 10,
    lineHeight: 20,
  },
  label: {
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: '#dc3545',
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 15,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  noUsersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUsersText: {
    fontSize: 18,
    color: '#6c757d',
  },
  pagination: {
    marginTop: 20,
    paddingBottom: 20,
  },
  paginationDesktop: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  paginationMobile: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  paginationBtn: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  paginationBtnDark: {
    borderColor: '#e9ecef',
  },
  activePage: {
    backgroundColor: '#007bff',
  },
  disabledBtn: {
    borderColor: '#ccc',
    opacity: 0.5,
  },
  paginationText: {
    color: '#007bff',
    fontSize: 14,
    fontWeight: '500',
  },
  activePageText: {
    color: 'white',
  },
  pageInfo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#343a40',
  },
});

export default AdminUsersPage;
