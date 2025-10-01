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
  Image,
  ScrollView,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '../supabase';

const { width, height } = Dimensions.get('window');

const ProductManagement = ({ navigation }) => {
  const [products, setProducts] = useState([]);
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
  const [darkMode, setDarkMode] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    /* Uncomment when integrating with Supabase
    const { data, error } = await supabase.from('products').select('*');
    if (error) {
      console.error('Error fetching products:', error);
    } else {
      setProducts(data);
    }
    */
    
    // Mock data for testing
    const mockProducts = [
      {
        id: 1,
        name: 'Fresh Apples',
        description: 'Premium quality red apples',
        category: 'Fruits',
        price: 120,
        original_price: 150,
        offer_percentage: 20,
        stock: 50,
        image_url: 'https://example.com/apple.jpg',
        location_tags: ['Delhi', 'Mumbai'],
        merchant_id: 'merchant_123'
      },
      {
        id: 2,
        name: 'Organic Bananas',
        description: 'Fresh organic bananas',
        category: 'Fruits',
        price: 80,
        original_price: 100,
        offer_percentage: 20,
        stock: 30,
        image_url: 'https://example.com/banana.jpg',
        location_tags: ['Bangalore', 'Chennai'],
        merchant_id: 'merchant_456'
      }
    ];
    setProducts(mockProducts);
    setLoading(false);
  };

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async () => {
    const requiredFields = [
      'name', 'description', 'category', 'price', 
      'original_price', 'offer_percentage', 'stock', 'location_tags', 'image_url'
    ];

    for (let field of requiredFields) {
      if (!form[field]) {
        Alert.alert('Error', 'Please fill out all fields.');
        return;
      }
    }

    const productData = {
      ...form,
      price: parseFloat(form.price),
      original_price: parseFloat(form.original_price),
      offer_percentage: parseFloat(form.offer_percentage),
      stock: parseInt(form.stock),
      location_tags: form.location_tags.split(',').map(tag => tag.trim()),
    };

    /* Uncomment when integrating with Supabase
    let result;
    if (editId) {
      result = await supabase
        .from('products')
        .update(productData)
        .eq('id', editId);
    } else {
      result = await supabase.from('products').insert([productData]);
    }

    if (result.error) {
      Alert.alert('Error', 'Error saving product: ' + result.error.message);
    } else {
      Alert.alert('Success', 'Product saved successfully!');
      fetchProducts();
      resetForm();
    }
    */
    
    // Mock save operation
    if (editId) {
      setProducts(prevProducts => 
        prevProducts.map(p => p.id === editId ? { ...productData, id: editId } : p)
      );
    } else {
      const newProduct = { ...productData, id: Date.now() };
      setProducts(prevProducts => [...prevProducts, newProduct]);
    }
    
    Alert.alert('Success', 'Product saved successfully!');
    resetForm();
  };

  const resetForm = () => {
    setForm({
      name: '', description: '', category: '', price: '', 
      original_price: '', offer_percentage: '', stock: '', 
      image_url: '', location_tags: ''
    });
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setForm({
      ...product,
      location_tags: product.location_tags.join(', '),
      stock: product.stock.toString(),
    });
    setEditId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            /* Uncomment when integrating with Supabase
            const { error } = await supabase.from('products').delete().eq('id', id);
            if (error) {
              Alert.alert('Error', 'Error deleting product: ' + error.message);
            } else {
              Alert.alert('Success', 'Product deleted successfully!');
              fetchProducts();
            }
            */
            
            setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
            Alert.alert('Success', 'Product deleted successfully!');
          },
        },
      ]
    );
  };

  const renderProductCard = ({ item: product }) => (
    <TouchableOpacity
      style={[styles.productCard, darkMode && styles.productCardDark]}
      onPress={() => setSelectedProduct(product)}
    >
      <Image
        source={{ uri: product.image_url || 'https://via.placeholder.com/150' }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <Text style={[styles.productName, darkMode && styles.textDark]}>
          {product.name}
        </Text>
        <Text style={[styles.productCategory, { color: getCategoryColor(product.category) }]}>
          {product.category}
        </Text>
        <Text style={[styles.productPrice, darkMode && styles.textDark]}>
          ₹{product.price}
        </Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEdit(product)}
          >
            <Ionicons name="pencil" size={16} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(product.id)}
          >
            <Ionicons name="trash" size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const getCategoryColor = (category) => {
    const categoryColors = {
      Fruits: '#ff4b5c',
      Vegetables: '#28df99',
      Snacks: '#ffc107',
      Dairy: '#6f42c1',
      Others: '#17a2b8',
    };
    return categoryColors[category] || categoryColors['Others'];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3f72af" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.containerDark]}>
      <StatusBar 
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={darkMode ? '#1e1e2f' : '#f9f7f7'}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={darkMode ? '#f5f5f5' : '#112d4e'} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, darkMode && styles.textDark]}>
          Product Management
        </Text>
        
        <TouchableOpacity
          style={styles.darkToggle}
          onPress={() => setDarkMode(!darkMode)}
        >
          <Ionicons 
            name={darkMode ? 'sunny' : 'moon'} 
            size={24} 
            color={darkMode ? '#f5f5f5' : '#112d4e'} 
          />
        </TouchableOpacity>
      </View>

      {/* Add Product Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowForm(true)}
      >
        <Ionicons name="add" size={24} color="white" />
        <Text style={styles.addButtonText}>Add Product</Text>
      </TouchableOpacity>

      {/* Products Grid */}
      <FlatList
        data={products}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={width > 768 ? 2 : 1}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
      />

      {/* Product Form Modal */}
      <Modal
        visible={showForm}
        animationType="slide"
        onRequestClose={() => setShowForm(false)}
      >
        <SafeAreaView style={[styles.modalContainer, darkMode && styles.containerDark]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.formContainer}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, darkMode && styles.textDark]}>
                  {editId ? 'Edit Product' : 'Add Product'}
                </Text>
                <TouchableOpacity onPress={() => setShowForm(false)}>
                  <Ionicons name="close" size={24} color={darkMode ? '#f5f5f5' : '#112d4e'} />
                </TouchableOpacity>
              </View>

              <View style={[styles.form, darkMode && styles.formDark]}>
                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Product Name"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.name}
                  onChangeText={(text) => handleInputChange('name', text)}
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Description"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.description}
                  onChangeText={(text) => handleInputChange('description', text)}
                  multiline
                />

                <View style={[styles.input, darkMode && styles.inputDark, styles.pickerContainer]}>
                  <Picker
                    selectedValue={form.category}
                    onValueChange={(value) => handleInputChange('category', value)}
                    style={[styles.picker, darkMode && styles.pickerDark]}
                  >
                    <Picker.Item label="Select Category" value="" />
                    <Picker.Item label="Fruits" value="Fruits" />
                    <Picker.Item label="Vegetables" value="Vegetables" />
                    <Picker.Item label="Snacks" value="Snacks" />
                    <Picker.Item label="Dairy" value="Dairy" />
                    <Picker.Item label="Others" value="Others" />
                  </Picker>
                </View>

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Price"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.price}
                  onChangeText={(text) => handleInputChange('price', text)}
                  keyboardType="numeric"
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Original Price"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.original_price}
                  onChangeText={(text) => handleInputChange('original_price', text)}
                  keyboardType="numeric"
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Offer Percentage"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.offer_percentage}
                  onChangeText={(text) => handleInputChange('offer_percentage', text)}
                  keyboardType="numeric"
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Stock"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.stock}
                  onChangeText={(text) => handleInputChange('stock', text)}
                  keyboardType="numeric"
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Image URL"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.image_url}
                  onChangeText={(text) => handleInputChange('image_url', text)}
                />

                <TextInput
                  style={[styles.input, darkMode && styles.inputDark]}
                  placeholder="Location Tags (comma separated)"
                  placeholderTextColor={darkMode ? '#aaa' : '#666'}
                  value={form.location_tags}
                  onChangeText={(text) => handleInputChange('location_tags', text)}
                />

                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleSubmit}
                >
                  <Text style={styles.submitButtonText}>
                    {editId ? 'Update Product' : 'Add Product'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Product Details Modal */}
      <Modal
        visible={selectedProduct !== null}
        animationType="slide"
        onRequestClose={() => setSelectedProduct(null)}
      >
        {selectedProduct && (
          <SafeAreaView style={[styles.modalContainer, darkMode && styles.containerDark]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, darkMode && styles.textDark]}>
                  Product Details
                </Text>
                <TouchableOpacity onPress={() => setSelectedProduct(null)}>
                  <Ionicons name="close" size={24} color={darkMode ? '#f5f5f5' : '#112d4e'} />
                </TouchableOpacity>
              </View>

              <View style={styles.productDetails}>
                <Image
                  source={{ uri: selectedProduct.image_url || 'https://via.placeholder.com/300' }}
                  style={styles.detailImage}
                />
                
                <Text style={[styles.detailTitle, darkMode && styles.textDark]}>
                  {selectedProduct.name}
                </Text>
                
                <Text style={[styles.detailText, darkMode && styles.textDark]}>
                  {selectedProduct.description}
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Category: <Text style={{ color: getCategoryColor(selectedProduct.category) }}>
                    {selectedProduct.category}
                  </Text>
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Price: ₹{selectedProduct.price}
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Original Price: ₹{selectedProduct.original_price}
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Offer: {selectedProduct.offer_percentage}%
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Stock: {selectedProduct.stock}
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Locations: {selectedProduct.location_tags?.join(', ')}
                </Text>
                
                <Text style={[styles.detailLabel, darkMode && styles.textDark]}>
                  Merchant: {selectedProduct.merchant_id}
                </Text>

                <View style={styles.detailActions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => {
                      handleEdit(selectedProduct);
                      setSelectedProduct(null);
                    }}
                  >
                    <Text style={styles.buttonText}>Edit</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => {
                      handleDelete(selectedProduct.id);
                      setSelectedProduct(null);
                    }}
                  >
                    <Text style={styles.buttonText}>Delete</Text>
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
    backgroundColor: '#f9f7f7',
  },
  containerDark: {
    backgroundColor: '#1e1e2f',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f7f7',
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
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#112d4e',
    flex: 1,
    textAlign: 'center',
  },
  textDark: {
    color: '#f5f5f5',
  },
  darkToggle: {
    padding: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3f72af',
    marginHorizontal: 20,
    marginVertical: 15,
    paddingVertical: 12,
    borderRadius: 10,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  productsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    marginHorizontal: width > 768 ? 8 : 0,
    flex: width > 768 ? 0.48 : 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productCardDark: {
    backgroundColor: '#2c2c3e',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#112d4e',
    marginBottom: 5,
  },
  productCategory: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3f72af',
    marginBottom: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  editButton: {
    backgroundColor: '#ffc107',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 0.48,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 0.48,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f9f7f7',
  },
  formContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#112d4e',
  },
  form: {
    padding: 20,
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formDark: {
    backgroundColor: '#2c2c3e',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: 'white',
  },
  inputDark: {
    backgroundColor: '#3c3c4f',
    borderColor: '#555',
    color: '#f0f0f0',
  },
  pickerContainer: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  picker: {
    height: 50,
  },
  pickerDark: {
    color: '#f0f0f0',
  },
  submitButton: {
    backgroundColor: '#3f72af',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  productDetails: {
    padding: 20,
  },
  detailImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 15,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#112d4e',
    marginBottom: 10,
  },
  detailText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
    lineHeight: 22,
  },
  detailLabel: {
    fontSize: 16,
    color: '#112d4e',
    marginBottom: 8,
    fontWeight: '500',
  },
  detailActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
});

export default ProductManagement;
