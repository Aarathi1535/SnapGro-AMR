
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  FlatList,
  Modal,
  ActivityIndicator,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
// import { supabase } from '../supabase'; // Add your Supabase import

// Required Dependencies:
// npm install @react-native-picker/picker
// npm install expo-image-picker
// npm install @react-native-async-storage/async-storage  
// npm install react-native-vector-icons

const { width, height } = Dimensions.get('window');

const AddProducts = ({ merchantId, navigation }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    original_price: '',
    offer_percentage: '',
    stock: '',
    image_url: '',
    location_tags: '',
  });
  const [editId, setEditId] = useState(null);
  const [editTable, setEditTable] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showImagePicker, setShowImagePicker] = useState(false);

  useEffect(() => {
    if (merchantId) {
      fetchProducts();
    }
  }, [merchantId]);

  useEffect(() => {
    const filtered = products.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('merchant_id', merchantId);

      if (productsError) throw productsError;

      const { data: merchantProductsData, error: merchantProductsError } =
        await supabase.from('merchant_products').select('*').eq('merchant_id', merchantId);

      if (merchantProductsError) throw merchantProductsError;

      const taggedProducts = (productsData || []).map((p) => ({
        ...p,
        _table: 'products',
      }));
      const taggedMerchantProducts = (merchantProductsData || []).map((p) => ({
        ...p,
        _table: 'merchant_products',
      }));

      const combinedData = [...taggedProducts, ...taggedMerchantProducts];
      setProducts(combinedData);
      setFilteredProducts(combinedData);
    } catch (error) {
      console.error('Error fetching products:', error);
      Alert.alert('Error', 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleInputChange = (name, value) => {
    setForm({ ...form, [name]: value });
  };

  const handleImageUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permissions are required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setUploading(true);
      try {
        const imageUri = result.assets[0].uri;

        // Upload to Supabase Storage
        const fileExt = imageUri.split('.').pop();
        const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
        const filePath = `products/${fileName}`;

        const formData = new FormData();
        formData.append('file', {
          uri: imageUri,
          type: `image/${fileExt}`,
          name: fileName,
        });

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, formData);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        setForm({ ...form, image_url: urlData.publicUrl });
        Alert.alert('Success', 'Image uploaded successfully!');
      } catch (error) {
        Alert.alert('Error', 'Failed to upload image');
      } finally {
        setUploading(false);
        setShowImagePicker(false);
      }
    }
  };

  const handleCameraCapture = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permissions are required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setUploading(true);
      try {
        const imageUri = result.assets[0].uri;
        setForm({ ...form, image_url: imageUri });
        Alert.alert('Success', 'Image captured successfully!');
      } catch (error) {
        Alert.alert('Error', 'Failed to process image');
      } finally {
        setUploading(false);
        setShowImagePicker(false);
      }
    }
  };

  const handleSubmit = async () => {
    const requiredFields = [
      'name', 'description', 'category', 'price', 'original_price',
      'offer_percentage', 'stock', 'location_tags', 'image_url'
    ];

    const emptyFields = requiredFields.filter((field) => !form[field]);
    if (emptyFields.length > 0) {
      Alert.alert('Error', `Missing: ${emptyFields.join(', ')}`);
      return;
    }

    const productData = {
      ...form,
      merchant_id: merchantId,
      price: parseFloat(form.price),
      original_price: parseFloat(form.original_price),
      offer_percentage: parseFloat(form.offer_percentage),
      stock: parseInt(form.stock),
      location_tags: form.location_tags.split(',').map((tag) => tag.trim()),
    };

    try {
      let result;
      if (editId) {
        result = await supabase
          .from(editTable)
          .update(productData)
          .eq('id', editId)
          .eq('merchant_id', merchantId);
      } else {
        result = await supabase.from('merchant_products').insert([productData]);
      }

      if (result.error) {
        Alert.alert('Error', 'Error saving product: ' + result.error.message);
      } else {
        Alert.alert('Success', 'Product saved successfully!');
        fetchProducts();
        setForm({
          name: '', description: '', category: '', price: '', original_price: '',
          offer_percentage: '', stock: '', image_url: '', location_tags: '',
        });
        setEditId(null);
        setEditTable(null);
        setShowForm(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price.toString(),
      original_price: product.original_price.toString(),
      offer_percentage: product.offer_percentage.toString(),
      stock: product.stock.toString(),
      image_url: product.image_url,
      location_tags: product.location_tags?.join(', ') || '',
    });
    setEditId(product.id);
    setEditTable(product._table);
    setShowForm(true);
    setSelectedProduct(null);
  };

  const handleDelete = async (id, table) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from(table)
                .delete()
                .eq('id', id)
                .eq('merchant_id', merchantId);

              if (error) {
                Alert.alert('Error', 'Error deleting product: ' + error.message);
              } else {
                Alert.alert('Success', 'Product deleted successfully!');
                fetchProducts();
                setSelectedProduct(null);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          },
        },
      ]
    );
  };

  const getCategoryColor = (category) => {
    const colors = {
      Fruits: '#ff4b5c',
      Vegetables: '#28df99',
      Snacks: '#ffc107',
      Dairy: '#6f42c1',
      Others: '#17a2b8',
    };
    return colors[category] || colors['Others'];
  };

  const renderProductCard = ({ item }) => (
    <TouchableOpacity 
      style={[styles.productCard, darkMode && styles.productCardDark]} 
      onPress={() => setSelectedProduct(item)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.image_url }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={[styles.productName, darkMode && styles.textDark]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.productPrice}>₹{item.price}</Text>
        <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <Text style={[styles.productStock, darkMode && styles.textDark]}>
          Stock: {item.stock}
        </Text>
        {item.offer_percentage > 0 && (
          <Text style={styles.offerText}>{item.offer_percentage}% OFF</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderForm = () => (
    <Modal
      visible={showForm}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <KeyboardAvoidingView
        style={styles.formContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.formScrollContainer}
          contentContainerStyle={styles.formScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Form Header */}
          <View style={styles.formHeader}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowForm(false)}
            >
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
            <Text style={styles.formTitle}>
              {editId ? 'Edit Product' : 'Add New Product'}
            </Text>
            <View style={styles.placeholder} />
          </View>

          {/* Form Fields */}
          <View style={styles.formContent}>
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              placeholderTextColor="#666"
              value={form.name}
              onChangeText={(text) => handleInputChange('name', text)}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              placeholderTextColor="#666"
              value={form.description}
              onChangeText={(text) => handleInputChange('description', text)}
              multiline
              numberOfLines={3}
            />

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={form.category}
                style={styles.picker}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <Picker.Item label="Select Category" value="" />
                <Picker.Item label="Fruits" value="Fruits" />
                <Picker.Item label="Vegetables" value="Vegetables" />
                <Picker.Item label="Snacks" value="Snacks" />
                <Picker.Item label="Dairy" value="Dairy" />
                <Picker.Item label="Others" value="Others" />
              </Picker>
            </View>

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfWidth]}
                placeholder="Price"
                placeholderTextColor="#666"
                value={form.price}
                onChangeText={(text) => handleInputChange('price', text)}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfWidth]}
                placeholder="Original Price"
                placeholderTextColor="#666"
                value={form.original_price}
                onChangeText={(text) => handleInputChange('original_price', text)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfWidth]}
                placeholder="Offer %"
                placeholderTextColor="#666"
                value={form.offer_percentage}
                onChangeText={(text) => handleInputChange('offer_percentage', text)}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfWidth]}
                placeholder="Stock"
                placeholderTextColor="#666"
                value={form.stock}
                onChangeText={(text) => handleInputChange('stock', text)}
                keyboardType="numeric"
              />
            </View>

            <TextInput
              style={styles.input}
              placeholder="Location Tags (comma-separated)"
              placeholderTextColor="#666"
              value={form.location_tags}
              onChangeText={(text) => handleInputChange('location_tags', text)}
            />

            {/* Image Upload */}
            <TouchableOpacity 
              style={styles.imageButton}
              onPress={() => setShowImagePicker(true)}
              disabled={uploading}
            >
              <Icon name="camera-alt" size={20} color="white" />
              <Text style={styles.imageButtonText}>
                {uploading ? 'Uploading...' : 'Select Image'}
              </Text>
            </TouchableOpacity>

            {form.image_url ? (
              <Image source={{ uri: form.image_url }} style={styles.previewImage} />
            ) : null}

            {/* Submit Button */}
            <TouchableOpacity 
              style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Icon name="save" size={20} color="white" />
                  <Text style={styles.submitButtonText}>
                    {editId ? 'Update Product' : 'Add Product'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );

  const renderProductDetail = () => (
    <Modal
      visible={!!selectedProduct}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.detailContainer}>
        <ScrollView style={styles.detailScrollContainer}>
          {selectedProduct && (
            <>
              <View style={styles.detailHeader}>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setSelectedProduct(null)}
                >
                  <Icon name="close" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.detailTitle}>Product Details</Text>
                <View style={styles.placeholder} />
              </View>

              <Image 
                source={{ uri: selectedProduct.image_url }} 
                style={styles.detailImage} 
              />

              <View style={styles.detailContent}>
                <Text style={styles.detailName}>{selectedProduct.name}</Text>
                <Text style={styles.detailDescription}>{selectedProduct.description}</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category:</Text>
                  <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(selectedProduct.category) }]}>
                    <Text style={styles.categoryText}>{selectedProduct.category}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Price:</Text>
                  <Text style={styles.detailValue}>₹{selectedProduct.price}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Original Price:</Text>
                  <Text style={styles.detailValueStrike}>₹{selectedProduct.original_price}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Offer:</Text>
                  <Text style={styles.detailOffer}>{selectedProduct.offer_percentage}% OFF</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Stock:</Text>
                  <Text style={styles.detailValue}>{selectedProduct.stock} units</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Locations:</Text>
                  <Text style={styles.detailValue}>
                    {selectedProduct.location_tags?.join(', ') || 'No tags'}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => handleEdit(selectedProduct)}
                  >
                    <Icon name="edit" size={18} color="white" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(selectedProduct.id, selectedProduct._table)}
                  >
                    <Icon name="delete" size={18} color="white" />
                    <Text style={styles.actionButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );

  const renderImagePicker = () => (
    <Modal
      visible={showImagePicker}
      transparent={true}
      animationType="fade"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.imagePickerModal}>
          <Text style={styles.imagePickerTitle}>Select Image</Text>

          <TouchableOpacity 
            style={styles.imagePickerButton}
            onPress={handleImageUpload}
          >
            <Icon name="photo-library" size={24} color="#007bff" />
            <Text style={styles.imagePickerButtonText}>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.imagePickerButton}
            onPress={handleCameraCapture}
          >
            <Icon name="camera-alt" size={24} color="#007bff" />
            <Text style={styles.imagePickerButtonText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.imagePickerButton, styles.cancelButton]}
            onPress={() => setShowImagePicker(false)}
          >
            <Icon name="close" size={24} color="#666" />
            <Text style={[styles.imagePickerButtonText, styles.cancelText]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>
      {/* Header */}
      <View style={[styles.header, darkMode && styles.headerDark]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <Icon name="arrow-back" size={24} color={darkMode ? "#fff" : "#333"} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, darkMode && styles.textDark]}>My Products</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.darkToggle}
            onPress={() => setDarkMode(!darkMode)}
          >
            <Icon name={darkMode ? "light-mode" : "dark-mode"} size={20} color={darkMode ? "#fff" : "#333"} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowForm(true)}
          >
            <Icon name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, darkMode && styles.searchContainerDark]}>
        <Icon name="search" size={20} color="#666" />
        <TextInput
          style={[styles.searchInput, darkMode && styles.searchInputDark]}
          placeholder="Search products..."
          placeholderTextColor="#666"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Product Count */}
      <Text style={[styles.productCount, darkMode && styles.textDark]}>
        Total Products: {filteredProducts.length}
      </Text>

      {/* Products Grid */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        style={styles.productsList}
        contentContainerStyle={styles.productsContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007bff']}
            tintColor="#007bff"
          />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="inventory" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No products found</Text>
            <Text style={styles.emptySubText}>Add your first product to get started</Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={() => setShowForm(true)}
            >
              <Text style={styles.emptyButtonText}>Add Product</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Modals */}
      {renderForm()}
      {renderProductDetail()}
      {renderImagePicker()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  containerDark: {
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    marginTop: Platform.OS === 'ios' ? 44 : 0,
  },
  headerDark: {
    backgroundColor: '#2d2d2d',
    borderBottomColor: '#404040',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  darkToggle: {
    padding: 8,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: '#007bff',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  searchContainerDark: {
    backgroundColor: '#2d2d2d',
    borderColor: '#404040',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  searchInputDark: {
    color: '#fff',
  },
  productCount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginHorizontal: 16,
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  productsList: {
    flex: 1,
    paddingHorizontal: 8,
  },
  productsContent: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    width: (width - 48) / 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productCardDark: {
    backgroundColor: '#2d2d2d',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#28a745',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  productStock: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  offerText: {
    fontSize: 12,
    color: '#dc3545',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  textDark: {
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  emptyButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  formContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  formScrollContainer: {
    flex: 1,
  },
  formScrollContent: {
    padding: 20,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  closeButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  formContent: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'white',
    marginBottom: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: 'white',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  halfWidth: {
    width: '48%',
  },
  imageButton: {
    flexDirection: 'row',
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  imageButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#007bff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.6,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  detailScrollContainer: {
    flex: 1,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  detailContent: {
    padding: 20,
  },
  detailName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailValue: {
    fontSize: 16,
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailValueStrike: {
    fontSize: 16,
    color: '#999',
    textDecorationLine: 'line-through',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  detailOffer: {
    fontSize: 16,
    color: '#dc3545',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  actionButton: {
    flexDirection: 'row',
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  editButton: {
    backgroundColor: '#ffc107',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePickerModal: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: width - 40,
    maxWidth: 300,
  },
  imagePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    marginBottom: 12,
  },
  imagePickerButtonText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  cancelButton: {
    backgroundColor: '#e9ecef',
  },
  cancelText: {
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

export default AddProducts;
