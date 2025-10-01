import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Modal,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

const { width } = Dimensions.get('window');

const RiderApprovalPanel = ({ navigation }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    
    /* Uncomment when integrating with Supabase
    const { data, error } = await supabase
      .from('rider_requests')
      .select('*')
      .eq('approved', false);
      
    if (error) {
      console.error('Error fetching requests:', error);
    } else {
      setRequests(data);
    }
    */
    
    // Mock data for testing
    const mockRequests = [
      {
        id: 1,
        role: 'rider',
        name: 'John Doe',
        username: 'johndoe',
        phone: '9876543210',
        email: 'john@example.com',
        location: 'Delhi',
        udyam_number: 'UDYAM-DL-06-0012345',
        vehicle_number: 'DL01AB1234',
        driving_license_number: 'DL1234567890',
        front_number_plate_url: 'https://example.com/front.jpg',
        back_number_plate_url: 'https://example.com/back.jpg',
        unique_id: 'rid_001',
        password: 'encrypted_password'
      },
      {
        id: 2,
        role: 'merchant',
        name: 'Jane Smith',
        username: 'janesmith',
        phone: '9876543211',
        email: 'jane@example.com',
        location: 'Mumbai',
        shop_name: 'Jane\'s Store',
        gst_number: 'GST123456789',
        driving_license_number: 'MH1234567890',
        unique_id: 'mer_001',
        password: 'encrypted_password'
      }
    ];
    setRequests(mockRequests);
    setLoading(false);
  };

  const handleApprove = async (user) => {
    Alert.alert(
      'Approve Request',
      `Are you sure you want to approve ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            const table = user.role === 'rider' ? 'platform_riders' : 'platform_merchants';
            
            /* Uncomment when integrating with Supabase
            const { error: insertError } = await supabase.from(table).insert([{
              unique_id: user.unique_id,
              username: user.username,
              phone: user.phone,
              email: user.email,
              password: user.password,
              location: user.location,
              name: user.name,
              role: user.role,
              ...(user.role === 'rider' && {
                driving_license_number: user.driving_license_number,
                vehicle_number: user.vehicle_number,
                udyam_number: user.udyam_number
              }),
              ...(user.role === 'merchant' && {
                shop_name: user.shop_name,
                gst_number: user.gst_number
              })
            }]);

            if (insertError) {
              Alert.alert('Error', 'Error approving request: ' + insertError.message);
              return;
            }

            await supabase
              .from(user.role === 'rider' ? 'rider_requests' : 'merchant_requests')
              .delete()
              .eq('id', user.id);
            */
            
            // Mock approval
            setRequests(prevRequests => prevRequests.filter(r => r.id !== user.id));
            Alert.alert('Success', `${user.role} approved and added to the system.`);
          },
        },
      ]
    );
  };

  const handleReject = async (id, name) => {
    Alert.alert(
      'Reject Request',
      `Are you sure you want to reject ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            /* Uncomment when integrating with Supabase
            await supabase.from('rider_requests').delete().eq('id', id);
            */
            
            setRequests(prevRequests => prevRequests.filter(r => r.id !== id));
            Alert.alert('Success', 'Request rejected.');
          },
        },
      ]
    );
  };

  const renderRequestCard = ({ item: user }) => (
    <TouchableOpacity
      style={styles.requestCard}
      onPress={() => setSelectedUser(user)}
    >
      <View style={styles.userInfo}>
        <View style={styles.userHeader}>
          <Text style={styles.userName}>{user.name}</Text>
          <View style={[
            styles.roleTag,
            { backgroundColor: user.role === 'merchant' ? '#28a745' : '#007bff' }
          ]}>
            <Text style={styles.roleText}>
              {user.role === 'merchant' ? 'Merchant' : 'Rider'}
            </Text>
          </View>
        </View>
        
        <Text style={styles.userDetail}>📧 {user.email}</Text>
        <Text style={styles.userDetail}>📱 {user.phone}</Text>
        <Text style={styles.userDetail}>📍 {user.location}</Text>
        
        {user.role === 'rider' && (
          <Text style={styles.userDetail}>🏍️ {user.vehicle_number}</Text>
        )}
        
        {user.role === 'merchant' && (
          <Text style={styles.userDetail}>🏪 {user.shop_name}</Text>
        )}
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.approveButton}
          onPress={() => handleApprove(user)}
        >
          <Ionicons name="checkmark" size={20} color="white" />
          <Text style={styles.buttonText}>Approve</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.rejectButton}
          onPress={() => handleReject(user.id, user.name)}
        >
          <Ionicons name="close" size={20} color="white" />
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Approval Panel</Text>
        
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      {requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No pending requests</Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequestCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.requestsList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* User Details Modal */}
      <Modal
        visible={selectedUser !== null}
        animationType="slide"
        onRequestClose={() => setSelectedUser(null)}
      >
        {selectedUser && (
          <SafeAreaView style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>User Details</Text>
                <TouchableOpacity onPress={() => setSelectedUser(null)}>
                  <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>

              <View style={styles.userDetails}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Role:</Text>
                  <View style={[
                    styles.roleTag,
                    { backgroundColor: selectedUser.role === 'merchant' ? '#28a745' : '#007bff' }
                  ]}>
                    <Text style={styles.roleText}>
                      {selectedUser.role === 'merchant' ? 'Merchant' : 'Rider'}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Name:</Text>
                  <Text style={styles.detailValue}>{selectedUser.name}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Username:</Text>
                  <Text style={styles.detailValue}>{selectedUser.username}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>{selectedUser.phone}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{selectedUser.email}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location:</Text>
                  <Text style={styles.detailValue}>{selectedUser.location}</Text>
                </View>

                {selectedUser.role === 'merchant' && (
                  <>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Shop Name:</Text>
                      <Text style={styles.detailValue}>{selectedUser.shop_name}</Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>GST Number:</Text>
                      <Text style={styles.detailValue}>{selectedUser.gst_number}</Text>
                    </View>
                  </>
                )}

                {selectedUser.role === 'rider' && (
                  <>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Udyam Number:</Text>
                      <Text style={styles.detailValue}>{selectedUser.udyam_number}</Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Vehicle Number:</Text>
                      <Text style={styles.detailValue}>{selectedUser.vehicle_number}</Text>
                    </View>

                    {selectedUser.front_number_plate_url && (
                      <View style={styles.imageSection}>
                        <Text style={styles.detailLabel}>Front Number Plate:</Text>
                        <Image
                          source={{ uri: selectedUser.front_number_plate_url }}
                          style={styles.plateImage}
                        />
                      </View>
                    )}

                    {selectedUser.back_number_plate_url && (
                      <View style={styles.imageSection}>
                        <Text style={styles.detailLabel}>Back Number Plate:</Text>
                        <Image
                          source={{ uri: selectedUser.back_number_plate_url }}
                          style={styles.plateImage}
                        />
                      </View>
                    )}
                  </>
                )}

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>License Number:</Text>
                  <Text style={styles.detailValue}>{selectedUser.driving_license_number}</Text>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.approveButton}
                    onPress={() => {
                      handleApprove(selectedUser);
                      setSelectedUser(null);
                    }}
                  >
                    <Ionicons name="checkmark" size={20} color="white" />
                    <Text style={styles.buttonText}>Approve</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => {
                      handleReject(selectedUser.id, selectedUser.name);
                      setSelectedUser(null);
                    }}
                  >
                    <Ionicons name="close" size={20} color="white" />
                    <Text style={styles.buttonText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  placeholder: {
    width: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 15,
  },
  requestsList: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  requestCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userInfo: {
    marginBottom: 15,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
  },
  roleTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  userDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  approveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28a745',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 0.48,
    justifyContent: 'center',
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc3545',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 0.48,
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  userDetails: {
    padding: 20,
  },
  detailSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    minWidth: 120,
  },
  detailValue: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  imageSection: {
    marginBottom: 15,
  },
  plateImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginTop: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
});

export default RiderApprovalPanel;
