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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// import { supabase } from '../supabase';

const { width } = Dimensions.get('window');
const ITEMS_PER_PAGE = 10;

const RiderMerchantDetails = ({ navigation }) => {
  const [merchants, setMerchants] = useState([]);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('merchants');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEntity, setSelectedEntity] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    /* Uncomment when integrating with Supabase
    // Fetch merchants
    const { data: merchantData, error: merchantError } = await supabase
      .from('platform_merchants')
      .select('*');
    if (merchantError) console.error('Merchant fetch error:', merchantError);

    // Fetch riders
    const { data: riderData, error: riderError } = await supabase
      .from('platform_riders')
      .select('*');
    if (riderError) console.error('Rider fetch error:', riderError);

    setMerchants(merchantData || []);
    setRiders(riderData || []);
    */
    
    // Mock data for testing
    const mockMerchants = [
      {
        id: 1,
        name: 'John Store',
        email: 'john@store.com',
        phone: '9876543210',
        default_address: '123 Main St, Delhi',
        shop_name: 'John\'s Grocery',
        gst_number: 'GST123456789',
        unique_id: 'mer_001'
      },
      {
        id: 2,
        name: 'Jane Market',
        email: 'jane@market.com',
        phone: '9876543211',
        default_address: '456 Oak Ave, Mumbai',
        shop_name: 'Jane\'s Fresh Market',
        gst_number: 'GST987654321',
        unique_id: 'mer_002'
      }
    ];

    const mockRiders = [
      {
        id: 1,
        name: 'Bob Rider',
        email: 'bob@rider.com',
        phone: '9876543212',
        default_address: '789 Pine St, Bangalore',
        unique_id: 'rid_001',
        vehicle_number: 'KA01AB1234',
        driving_license_number: 'KA1234567890',
        udyam_number: 'UDYAM-KA-06-0012345'
      },
      {
        id: 2,
        name: 'Alice Delivery',
        email: 'alice@delivery.com',
        phone: '9876543213',
        default_address: '321 Elm St, Chennai',
        unique_id: 'rid_002',
        vehicle_number: 'TN01CD5678',
        driving_license_number: 'TN9876543210',
        udyam_number: 'UDYAM-TN-06-0054321'
      }
    ];

    setMerchants(mockMerchants);
    setRiders(mockRiders);
    setLoading(false);
  };

  const handleDelete = async (type, id, name) => {
    Alert.alert(
      'Delete Confirmation',
      `Are you sure you want to delete ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            /* Uncomment when integrating with Supabase
            const table = type === 'merchant' ? 'platform_merchants' : 'platform_riders';
            const { error } = await supabase.from(table).delete().eq('id', id);
            if (error) {
              console.error('Delete error:', error);
              Alert.alert('Error', 'Failed to delete ' + type);
              return;
            }
            */
            
            // Mock deletion
            if (type === 'merchant') {
              setMerchants(prev => prev.filter(m => m.id !== id));
            } else {
              setRiders(prev => prev.filter(r => r.id !== id));
            }
            
            Alert.alert('Success', `${type} deleted successfully`);
          },
        },
      ]
    );
  };

  const getCurrentEntities = () => {
    const entities = selectedTab === 'merchants' ? merchants : riders;
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return entities.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  const getTotalPages = () => {
    const totalItems = selectedTab === 'merchants' ? merchants.length : riders.length;
    return Math.ceil(totalItems / ITEMS_PER_PAGE);
  };

  const renderEntityCard = ({ item: entity }) => (
    <TouchableOpacity
      style={styles.entityCard}
      onPress={() => setSelectedEntity(entity)}
    >
      <View style={styles.entityHeader}>
        <Text style={styles.entityName}>{entity.name}</Text>
        <View style={[
          styles.typeTag,
          { backgroundColor: selectedTab === 'merchants' ? '#28a745' : '#007bff' }
        ]}>
          <Text style={styles.typeText}>
            {selectedTab === 'merchants' ? 'Merchant' : 'Rider'}
          </Text>
        </View>
      </View>

      <Text style={styles.entityDetail}>📧 {entity.email || 'N/A'}</Text>
      <Text style={styles.entityDetail}>📱 {entity.phone || 'N/A'}</Text>
      <Text style={styles.entityDetail}>📍 {entity.default_address || 'N/A'}</Text>

      {selectedTab === 'merchants' && (
        <Text style={styles.entityDetail}>🏪 {entity.shop_name || 'N/A'}</Text>
      )}

      {selectedTab === 'riders' && (
        <Text style={styles.entityDetail}>🏍️ {entity.vehicle_number || 'N/A'}</Text>
      )}

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(selectedTab === 'merchants' ? 'merchant' : 'rider', entity.id, entity.name)}
      >
        <Ionicons name="trash" size={16} color="white" />
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderPaginationButton = (pageNumber) => (
    <TouchableOpacity
      key={pageNumber}
      style={[
        styles.paginationButton,
        currentPage === pageNumber && styles.activePaginationButton
      ]}
      onPress={() => setCurrentPage(pageNumber)}
    >
      <Text
        style={[
          styles.paginationText,
          currentPage === pageNumber && styles.activePaginationText
        ]}
      >
        {pageNumber}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading data...</Text>
      </View>
    );
  }

  const currentEntities = getCurrentEntities();
  const totalPages = getTotalPages();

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
        
        <Text style={styles.headerTitle}>Users Management</Text>
        
        <View style={styles.placeholder} />
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            selectedTab === 'merchants' && styles.activeTabButton
          ]}
          onPress={() => {
            setSelectedTab('merchants');
            setCurrentPage(1);
          }}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'merchants' && styles.activeTabText
          ]}>
            Merchants ({merchants.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            selectedTab === 'riders' && styles.activeTabButton
          ]}
          onPress={() => {
            setSelectedTab('riders');
            setCurrentPage(1);
          }}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'riders' && styles.activeTabText
          ]}>
            Riders ({riders.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {currentEntities.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>
            No {selectedTab} found
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            data={currentEntities}
            renderItem={renderEntityCard}
            keyExtractor={(item) => `${selectedTab}_${item.id}`}
            contentContainerStyle={styles.entitiesList}
            showsVerticalScrollIndicator={false}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <View style={styles.paginationContainer}>
              <TouchableOpacity
                style={[styles.paginationButton, currentPage === 1 && styles.disabledButton]}
                onPress={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
              >
                <Text style={styles.paginationText}>Prev</Text>
              </TouchableOpacity>

              <View style={styles.pageNumbers}>
                {Array.from({ length: totalPages }, (_, i) => renderPaginationButton(i + 1))}
              </View>

              <TouchableOpacity
                style={[styles.paginationButton, currentPage === totalPages && styles.disabledButton]}
                onPress={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <Text style={styles.paginationText}>Next</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {/* Entity Details Modal */}
      <Modal
        visible={selectedEntity !== null}
        animationType="slide"
        onRequestClose={() => setSelectedEntity(null)}
      >
        {selectedEntity && (
          <SafeAreaView style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {selectedTab === 'merchants' ? 'Merchant' : 'Rider'} Details
                </Text>
                <TouchableOpacity onPress={() => setSelectedEntity(null)}>
                  <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>

              <View style={styles.entityDetails}>
                <Text style={styles.detailTitle}>{selectedEntity.name}</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{selectedEntity.email || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>{selectedEntity.phone || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Default Address:</Text>
                  <Text style={styles.detailValue}>{selectedEntity.default_address || 'N/A'}</Text>
                </View>

                {/* Render all other properties dynamically */}
                {Object.entries(selectedEntity).map(([key, value]) => {
                  if (['id', 'name', 'email', 'phone', 'default_address'].includes(key)) {
                    return null; // Already displayed above
                  }

                  return (
                    <View key={key} style={styles.detailRow}>
                      <Text style={styles.detailLabel}>
                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:
                      </Text>
                      <Text style={styles.detailValue}>
                        {value !== null && value !== '' ? value.toString() : 'N/A'}
                      </Text>
                    </View>
                  );
                })}

                <TouchableOpacity
                  style={styles.deleteButtonLarge}
                  onPress={() => {
                    handleDelete(
                      selectedTab === 'merchants' ? 'merchant' : 'rider',
                      selectedEntity.id,
                      selectedEntity.name
                    );
                    setSelectedEntity(null);
                  }}
                >
                  <Ionicons name="trash" size={20} color="white" />
                  <Text style={styles.deleteButtonText}>Delete {selectedTab === 'merchants' ? 'Merchant' : 'Rider'}</Text>
                </TouchableOpacity>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 15,
    borderRadius: 10,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTabButton: {
    backgroundColor: '#007bff',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: 'white',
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
  entitiesList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  entityCard: {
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
  entityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  entityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
  },
  typeTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  entityDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  paginationButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginHorizontal: 2,
  },
  activePaginationButton: {
    backgroundColor: '#007bff',
  },
  disabledButton: {
    borderColor: '#ccc',
    opacity: 0.5,
  },
  paginationText: {
    color: '#007bff',
    fontSize: 14,
    fontWeight: '500',
  },
  activePaginationText: {
    color: 'white',
  },
  pageNumbers: {
    flexDirection: 'row',
    marginHorizontal: 10,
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
  entityDetails: {
    padding: 20,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    minWidth: 140,
  },
  detailValue: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  deleteButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc3545',
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 30,
  },
});

export default RiderMerchantDetails;
