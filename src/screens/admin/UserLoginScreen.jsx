// import React, { useState } from 'react';
// import { View, Text, ScrollView, Alert, StyleSheet, Picker } from 'react-native';
// import InputField from '../components/InputField';
// import Button from '../components/Button';
// import FilePicker from '../components/FilePicker';
// import { supabase } from '../supabase'; // your supabase config
//
// export default function UserLoginScreen({ navigation }) {
//   const [role, setRole] = useState('rider');
//   const [isSignup, setIsSignup] = useState(false);
//
//   const [uniqueId, setUniqueId] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//
//   const [usernameOrPhone, setUsernameOrPhone] = useState('');
//   const [email, setEmail] = useState('');
//   const [phone, setPhone] = useState('');
//   const [vehicleNo, setVehicleNo] = useState('');
//   const [licenseNo, setLicenseNo] = useState('');
//   const [location, setLocation] = useState('Bulandshahr');
//
//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);
//
//   const handleLogin = async () => {
//     if (!uniqueId || !password) return Alert.alert('Fill all fields');
//
//     const table = role === 'rider' ? 'platform_riders' :
//                   role === 'merchant' ? 'platform_merchants' :
//                   'platform_users';
//
//     const { data, error } = await supabase
//       .from(table)
//       .select('*')
//       .eq('unique_id', uniqueId)
//       .eq('password', password)
//       .single();
//
//     if (error || !data) return Alert.alert('Invalid credentials');
//
//     Alert.alert(`Welcome ${data.name || 'User'}!`);
//
//     if (role === 'admin') navigation.replace('AdminDashboard');
//     else if (role === 'merchant') navigation.replace('MerchantDashboard');
//     else navigation.replace('RiderDashboard');
//   };
//
//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       <Text style={styles.title}>{isSignup ? 'Signup' : 'Login'}</Text>
//
//       {/* Role Selector */}
//       <Picker selectedValue={role} onValueChange={setRole} style={styles.picker}>
//         <Picker.Item label="Admin" value="admin" />
//         <Picker.Item label="Merchant" value="merchant" />
//         <Picker.Item label="Rider" value="rider" />
//       </Picker>
//
//       {isSignup ? (
//         <>
//           {role === 'rider' && (
//             <>
//               <InputField placeholder="Full Name" value={usernameOrPhone} onChangeText={setUsernameOrPhone} />
//               <InputField placeholder="Email" value={email} onChangeText={setEmail} />
//               <InputField placeholder="Phone" value={phone} onChangeText={setPhone} />
//               <InputField placeholder="Vehicle Number" value={vehicleNo} onChangeText={setVehicleNo} />
//               <InputField placeholder="License Number" value={licenseNo} onChangeText={setLicenseNo} />
//               <FilePicker image={frontNumberPlate} setImage={setFrontNumberPlate} />
//               <FilePicker image={backNumberPlate} setImage={setBackNumberPlate} />
//             </>
//           )}
//
//           <InputField placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
//           <InputField placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
//
//           <Button title="Signup" onPress={() => Alert.alert('Signup logic here')} />
//           <Text style={styles.switchText} onPress={() => setIsSignup(false)}>Already have an account? Login</Text>
//         </>
//       ) : (
//         <>
//           <InputField placeholder="Unique ID" value={uniqueId} onChangeText={setUniqueId} />
//           <InputField placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
//           <Button title="Login" onPress={handleLogin} />
//           <Text style={styles.switchText} onPress={() => setIsSignup(true)}>Don't have an account? Signup</Text>
//         </>
//       )}
//     </ScrollView>
//   );
// }
//
// const styles = StyleSheet.create({
//   container: { padding: 20, justifyContent: 'center' },
//   title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
//   picker: { marginVertical: 10 },
//   switchText: { textAlign: 'center', color: 'blue', marginTop: 10 },
// });

// -----#new

// import React, { useState } from 'react';
// import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
//
// export default function UserLoginScreen({ navigation }) {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//
//   const handleLogin = () => {
//     Alert.alert('Login Pressed', `Email: ${email}, Password: ${password}`);
//   };
//
//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Login</Text>
//       <TextInput
//         placeholder="Email"
//         value={email}
//         onChangeText={setEmail}
//         style={styles.input}
//       />
//       <TextInput
//         placeholder="Password"
//         value={password}
//         onChangeText={setPassword}
//         secureTextEntry
//         style={styles.input}
//       />
//       <Button title="Login" onPress={handleLogin} />
//     </View>
//   );
// }
//
// const styles = StyleSheet.create({
//   container: { flex: 1, justifyContent: 'center', padding: 20 },
//   title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
//   input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 15 },
// });

// --------

// import React, { useState, useEffect } from 'react';
// import { View, Text, TextInput, Button, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
// import * as ImagePicker from 'react-native-image-picker';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import { supabase } from '../supabase';
//
// const UserLoginScreen = ({ navigation }) => {
//   const [role, setRole] = useState('rider');
//   const [isSignup, setIsSignup] = useState(false);
//
//   // Common fields
//   const [uniqueId, setUniqueId] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//
//   // Rider fields
//   const [usernameOrPhone, setUsernameOrPhone] = useState('');
//   const [email, setEmail] = useState('');
//   const [phone, setPhone] = useState('');
//   const [vehicleNo, setVehicleNo] = useState('');
//   const [licenseNo, setLicenseNo] = useState('');
//   const [pincode, setPincode] = useState('');
//   const [stateName, setStateName] = useState('');
//   const [district, setDistrict] = useState('');
//   const [location, setLocation] = useState('Bulandshahr');
//
//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);
//
//   // Merchant fields
//   const [merchantName, setMerchantName] = useState('');
//   const [idType, setIdType] = useState('');
//   const [idNumber, setIdNumber] = useState('');
//
//   // Admin fields
//   const [adminName, setAdminName] = useState('');
//   const [adminEmail, setAdminEmail] = useState('');
//
//   // =================== LOCATION BY PIN =====================
//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
//       if (res.data[0].Status === 'Success') {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict('');
//         setStateName('');
//         Alert.alert('Invalid Pincode');
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert('Failed to fetch location');
//     }
//   };
//
//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict('');
//       setStateName('');
//     }
//   }, [pincode]);
//
//   // =================== IMAGE PICKER =====================
//   const pickImage = async (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: 'photo' }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert('Error picking image:', response.errorMessage);
//         return;
//       }
//       const asset = response.assets[0];
//       if (type === 'front') setFrontNumberPlate(asset);
//       else if (type === 'back') setBackNumberPlate(asset);
//     });
//   };
//
//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       const response = await fetch(file.uri);
//       const blob = await response.blob();
//       const { data, error } = await supabase.storage.from('numberplate').upload(fileName, blob);
//       if (error) throw error;
//       const { data: urlData } = supabase.storage.from('numberplate').getPublicUrl(fileName);
//       return urlData.publicUrl;
//     } catch (err) {
//       console.error(err);
//       throw err;
//     }
//   };
//
//   // =================== VALIDATION =====================
//   const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   const isValidPhone = (phone) => /^\d{10}$/.test(phone);
//
//   // =================== SIGNUP =====================
//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword) return Alert.alert('Passwords do not match');
//
//     const unique_id = Date.now().toString();
//
//     try {
//       if (role === 'rider') {
//         if (!frontNumberPlate || !backNumberPlate) return Alert.alert('Upload front and back number plate');
//         const frontFileName = `front_${unique_id}_${Date.now()}.jpg`;
//         const backFileName = `back_${unique_id}_${Date.now()}.jpg`;
//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);
//
//         const { error } = await supabase.from('rider_requests').insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;
//         Alert.alert('Signup request submitted. Wait for admin approval.');
//         setIsSignup(false);
//       } else if (role === 'merchant') {
//         const { error } = await supabase.from('merchant_requests').insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             name: merchantName,
//             email,
//             phone,
//             password,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             gst_number: idType === 'gst' ? idNumber : null,
//             udyam_number: idType === 'udyam' ? idNumber : null,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;
//         Alert.alert('Signup request submitted. Wait for admin approval.');
//         setIsSignup(false);
//       } else if (role === 'admin') {
//         const { error } = await supabase.from('platform_users').insert([
//           { unique_id, name: adminName, email: adminEmail, password, role: 'admin' },
//         ]);
//         if (error) throw error;
//         Alert.alert('Admin created successfully');
//         setIsSignup(false);
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Signup failed', err.message);
//     }
//   };
//
//   // =================== LOGIN =====================
//   const handleLogin = async () => {
//     if (!uniqueId || !password) return Alert.alert('Fill all fields');
//     setLoading(true);
//     let table = role === 'rider' ? 'platform_riders' : role === 'merchant' ? 'platform_merchants' : 'platform_users';
//     const { data, error } = await supabase.from(table).select('*').eq('unique_id', uniqueId).eq('password', password).single();
//     setLoading(false);
//     if (error || !data) return Alert.alert('Invalid credentials');
//
//     await AsyncStorage.setItem(role + '_user', JSON.stringify(data));
//     Alert.alert(`Welcome ${data.name}`);
//     // Navigate to dashboard (implement your dashboard screens)
//     if (role === 'admin') navigation.navigate('AdminDashboard');
//     else if (role === 'merchant') navigation.navigate('MerchantDashboard');
//     else navigation.navigate('RiderDashboard');
//   };
//
//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
//         {isSignup ? 'Signup' : 'Login'}
//       </Text>
//
//       <View style={{ marginBottom: 15 }}>
//         <Text>Role</Text>
//         <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
//           {['admin', 'merchant', 'rider'].map(r => (
//             <TouchableOpacity key={r} onPress={() => setRole(r)} style={{ padding: 10, backgroundColor: role === r ? '#2196F3' : '#ccc', borderRadius: 5 }}>
//               <Text style={{ color: '#fff' }}>{r}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>
//
//       {isSignup ? (
//         <>
//           {role === 'rider' && (
//             <>
//               <TextInput placeholder="Full Name" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="phone-pad" />
//               <TextInput placeholder="Vehicle Number" value={vehicleNo} onChangeText={setVehicleNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="License Number" value={licenseNo} onChangeText={setLicenseNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//
//               <Button title="Pick Front Number Plate" onPress={() => pickImage('front')} />
//               {frontNumberPlate && <Image source={{ uri: frontNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}
//               <Button title="Pick Back Number Plate" onPress={() => pickImage('back')} />
//               {backNumberPlate && <Image source={{ uri: backNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}
//
//               <TextInput placeholder="Pincode" value={pincode} onChangeText={setPincode} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="number-pad" />
//               <TextInput placeholder="District" value={district} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: '#eee' }} />
//               <TextInput placeholder="State" value={stateName} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: '#eee' }} />
//             </>
//           )}
//
//           {role === 'merchant' && (
//             <>
//               <TextInput placeholder="Merchant Name" value={merchantName} onChangeText={setMerchantName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Username" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//             </>
//           )}
//
//           {role === 'admin' && (
//             <>
//               <TextInput placeholder="Full Name" value={adminName} onChangeText={setAdminName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={adminEmail} onChangeText={setAdminEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//             </>
//           )}
//
//           <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           <TextInput placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           <Button title="Signup" onPress={handleSignup} />
//           <TouchableOpacity onPress={() => setIsSignup(false)} style={{ marginTop: 10 }}>
//             <Text style={{ color: 'blue', textAlign: 'center' }}>Already have an account? Login</Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <>
//           <TextInput placeholder="Unique ID" value={uniqueId} onChangeText={setUniqueId} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           {loading ? <ActivityIndicator size="large" /> : <Button title="Login" onPress={handleLogin} />}
//           <TouchableOpacity onPress={() => setIsSignup(true)} style={{ marginTop: 10 }}>
//             <Text style={{ color: 'blue', textAlign: 'center' }}>Don't have an account? Signup</Text>
//           </TouchableOpacity>
//         </>
//       )}
//     </ScrollView>
//   );
// };
//
// export default UserLoginScreen;

// ------

// import React from "react";
// import { View, Text } from "react-native";
//
// const UserLoginScreen = () => {
//   return (
//     <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "white" }}>
//       <Text style={{ fontSize: 22, color: "black" }}>👋 Hello, Login Screen is Working!</Text>
//     </View>
//   );
// };
//
// export default UserLoginScreen;

// ---------

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   Button,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { supabase } from '../../supabase';     // make sure supabase client is setup

// const UserLoginScreen = ({ navigation }) => {
//   const [role, setRole] = useState("rider");
//   const [isSignup, setIsSignup] = useState(false);

//   // Common fields
//   const [uniqueId, setUniqueId] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Rider fields
//   const [usernameOrPhone, setUsernameOrPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [licenseNo, setLicenseNo] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [district, setDistrict] = useState("");
//   const [location, setLocation] = useState("Bulandshahr");

//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);

//   // Merchant fields
//   const [merchantName, setMerchantName] = useState("");
//   const [idType, setIdType] = useState("");
//   const [idNumber, setIdNumber] = useState("");

//   // Admin fields
//   const [adminName, setAdminName] = useState("");
//   const [adminEmail, setAdminEmail] = useState("");

//   // =================== LOCATION BY PIN =====================
//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(
//         `https://api.postalpincode.in/pincode/${pin}`
//       );
//       if (res.data[0].Status === "Success") {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict("");
//         setStateName("");
//         Alert.alert("Invalid Pincode");
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert("Failed to fetch location");
//     }
//   };

//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict("");
//       setStateName("");
//     }
//   }, [pincode]);

//   // =================== IMAGE PICKER =====================
//   const pickImage = (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert("Error picking image:", response.errorMessage);
//         return;
//       }
//       const asset = response.assets && response.assets[0];
//       if (!asset) return;
//       if (type === "front") setFrontNumberPlate(asset);
//       else if (type === "back") setBackNumberPlate(asset);
//     });
//   };

//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       if (!file?.uri) throw new Error("File URI missing");
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error } = await supabase.storage
//         .from("numberplate")
//         .upload(fileName, blob, { upsert: true });
//       if (error) throw error;

//       const { data: urlData } = supabase.storage
//         .from("numberplate")
//         .getPublicUrl(fileName);
//       return urlData.publicUrl;
//     } catch (err) {
//       console.error(err);
//       throw err;
//     }
//   };

//   // =================== VALIDATION =====================
//   const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   const isValidPhone = (phone) => /^\d{10}$/.test(phone);

//   // =================== SIGNUP =====================
//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword) {
//       return Alert.alert("Passwords do not match");
//     }

//     const unique_id = Date.now().toString();

//     try {
//       if (role === "rider") {
//         if (!frontNumberPlate || !backNumberPlate)
//           return Alert.alert("Upload front and back number plate");

//         const frontFileName = `front_${unique_id}.jpg`;
//         const backFileName = `back_${unique_id}.jpg`;
//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);

//         const { error } = await supabase.from("rider_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "merchant") {
//         const { error } = await supabase.from("merchant_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             name: merchantName,
//             email,
//             phone,
//             password,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             gst_number: idType === "gst" ? idNumber : null,
//             udyam_number: idType === "udyam" ? idNumber : null,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "admin") {
//         const { error } = await supabase.from("platform_users").insert([
//           { unique_id, name: adminName, email: adminEmail, password, role },
//         ]);
//         if (error) throw error;

//         Alert.alert("Admin created successfully");
//         setIsSignup(false);
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Signup failed", err.message);
//     }
//   };

//   // =================== LOGIN =====================
//   const handleLogin = async () => {
//     if (!uniqueId || !password) {
//       return Alert.alert("Fill all fields");
//     }

//     setLoading(true);

//     // Select table based on role
//     let table = "";
//     if (role === "admin") table = "platform_users";
//     else if (role === "merchant") table = "platform_merchants";
//     else table = "platform_riders";

//     try {
//       const { data, error } = await supabase
//         .from(table)
//         .select("*")
//         .eq("unique_id", uniqueId)
//         .eq("password", password)
//         .single();

//       setLoading(false);

//       if (error || !data) {
//         return Alert.alert("Invalid credentials");
//       }

//       // Save user in AsyncStorage with role prefix
//       await AsyncStorage.setItem(`${role}_user`, JSON.stringify(data));

//       //  Show welcome message (fallback for missing name fields)
//       const displayName =
//         data.name || data.username || data.full_name || "User";
//       Alert.alert(`Welcome ${displayName}`);

//       //  Navigate based on role
//       if (role === "admin") {
//         navigation.navigate("AdminDashboard");
//       } else if (role === "merchant") {
//         navigation.navigate("MerchantDashboard");
//       } else {
//         navigation.navigate("RiderDashboard");
//       }
//     } catch (err) {
//       setLoading(false);
//       console.error("Login error:", err);
//       Alert.alert("Login failed", err.message || "Something went wrong");
//     }
//   };


//   // =================== RENDER =====================
//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text
//         style={{
//           fontSize: 24,
//           fontWeight: "bold",
//           textAlign: "center",
//           marginBottom: 20,
//         }}
//       >
//         {isSignup ? "Signup" : "Login"}
//       </Text>

//       {/* Role Selection */}
//       <View style={{ marginBottom: 15 }}>
//         <Text>Role</Text>
//         <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//           {["admin", "merchant", "rider"].map((r) => (
//             <TouchableOpacity
//               key={r}
//               onPress={() => setRole(r)}
//               style={{
//                 padding: 10,
//                 backgroundColor: role === r ? "#2196F3" : "#ccc",
//                 borderRadius: 5,
//               }}
//             >
//               <Text style={{ color: "#fff" }}>{r}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>

//       {/* Signup Section */}
//       {isSignup ? (
//         <>
//           {role === "rider" && (
//             <>
//               <TextInput
//                 placeholder="Full Name"
//                 value={usernameOrPhone}
//                 onChangeText={setUsernameOrPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={email}
//                 onChangeText={setEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Phone"
//                 value={phone}
//                 onChangeText={setPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//                 keyboardType="phone-pad"
//               />
//               <TextInput
//                 placeholder="Vehicle Number"
//                 value={vehicleNo}
//                 onChangeText={setVehicleNo}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="License Number"
//                 value={licenseNo}
//                 onChangeText={setLicenseNo}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />

//               <Button
//                 title="Pick Front Number Plate"
//                 onPress={() => pickImage("front")}
//               />
//               {frontNumberPlate?.uri && (
//                 <Image
//                   source={{ uri: frontNumberPlate.uri }}
//                   style={{ width: 150, height: 100, marginTop: 10 }}
//                 />
//               )}
//               <Button
//                 title="Pick Back Number Plate"
//                 onPress={() => pickImage("back")}
//               />
//               {backNumberPlate?.uri && (
//                 <Image
//                   source={{ uri: backNumberPlate.uri }}
//                   style={{ width: 150, height: 100, marginTop: 10 }}
//                 />
//               )}

//               <TextInput
//                 placeholder="Pincode"
//                 value={pincode}
//                 onChangeText={setPincode}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//                 keyboardType="number-pad"
//               />
//               <TextInput
//                 placeholder="District"
//                 value={district}
//                 editable={false}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                   backgroundColor: "#eee",
//                 }}
//               />
//               <TextInput
//                 placeholder="State"
//                 value={stateName}
//                 editable={false}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                   backgroundColor: "#eee",
//                 }}
//               />
//             </>
//           )}

//           {role === "merchant" && (
//             <>
//               <TextInput
//                 placeholder="Merchant Name"
//                 value={merchantName}
//                 onChangeText={setMerchantName}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Username"
//                 value={usernameOrPhone}
//                 onChangeText={setUsernameOrPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={email}
//                 onChangeText={setEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Phone"
//                 value={phone}
//                 onChangeText={setPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//             </>
//           )}

//           {role === "admin" && (
//             <>
//               <TextInput
//                 placeholder="Full Name"
//                 value={adminName}
//                 onChangeText={setAdminName}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={adminEmail}
//                 onChangeText={setAdminEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//             </>
//           )}

//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <TextInput
//             placeholder="Confirm Password"
//             value={confirmPassword}
//             onChangeText={setConfirmPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <Button title="Signup" onPress={handleSignup} />
//           <TouchableOpacity
//             onPress={() => setIsSignup(false)}
//             style={{ marginTop: 10 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Already have an account? Login
//             </Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <>
//           <TextInput
//             placeholder="Unique ID"
//             value={uniqueId}
//             onChangeText={setUniqueId}
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           {loading ? (
//             <ActivityIndicator size="large" />
//           ) : (
//             <Button title="Login" onPress={handleLogin} />
//           )}
//           <TouchableOpacity
//             onPress={() => setIsSignup(true)}
//             style={{ marginTop: 10 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Don't have an account? Signup
//             </Text>
//           </TouchableOpacity>
//         </>
//       )}
//     </ScrollView>
//   );
// };

// export default UserLoginScreen;


//version2
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   Button,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { supabase } from '../../supabase';     // make sure supabase client is setup

// const UserLoginScreen = ({ navigation, onLoginSuccess }) => {
//   const [role, setRole] = useState("rider");
//   const [isSignup, setIsSignup] = useState(false);

//   // Common fields
//   const [uniqueId, setUniqueId] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Rider fields
//   const [usernameOrPhone, setUsernameOrPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [licenseNo, setLicenseNo] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [district, setDistrict] = useState("");
//   const [location, setLocation] = useState("Bulandshahr");

//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);

//   // Merchant fields
//   const [merchantName, setMerchantName] = useState("");
//   const [idType, setIdType] = useState("");
//   const [idNumber, setIdNumber] = useState("");

//   // Admin fields
//   const [adminName, setAdminName] = useState("");
//   const [adminEmail, setAdminEmail] = useState("");

//   // =================== LOCATION BY PIN =====================
//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(
//         `https://api.postalpincode.in/pincode/${pin}`
//       );
//       if (res.data[0].Status === "Success") {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict("");
//         setStateName("");
//         Alert.alert("Invalid Pincode");
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert("Failed to fetch location");
//     }
//   };

//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict("");
//       setStateName("");
//     }
//   }, [pincode]);

//   // =================== IMAGE PICKER =====================
//   const pickImage = (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert("Error picking image:", response.errorMessage);
//         return;
//       }
//       const asset = response.assets && response.assets[0];
//       if (!asset) return;
//       if (type === "front") setFrontNumberPlate(asset);
//       else if (type === "back") setBackNumberPlate(asset);
//     });
//   };

//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       if (!file?.uri) throw new Error("File URI missing");
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error } = await supabase.storage
//         .from("numberplate")
//         .upload(fileName, blob, { upsert: true });
//       if (error) throw error;

//       const { data: urlData } = supabase.storage
//         .from("numberplate")
//         .getPublicUrl(fileName);
//       return urlData.publicUrl;
//     } catch (err) {
//       console.error(err);
//       throw err;
//     }
//   };

//   // =================== VALIDATION =====================
//   const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   const isValidPhone = (phone) => /^\d{10}$/.test(phone);

//   // =================== SIGNUP =====================
//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword) {
//       return Alert.alert("Passwords do not match");
//     }

//     const unique_id = Date.now().toString();

//     try {
//       if (role === "rider") {
//         if (!frontNumberPlate || !backNumberPlate)
//           return Alert.alert("Upload front and back number plate");

//         const frontFileName = `front_${unique_id}.jpg`;
//         const backFileName = `back_${unique_id}.jpg`;
//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);

//         const { error } = await supabase.from("rider_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "merchant") {
//         const { error } = await supabase.from("merchant_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             name: merchantName,
//             email,
//             phone,
//             password,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             gst_number: idType === "gst" ? idNumber : null,
//             udyam_number: idType === "udyam" ? idNumber : null,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "admin") {
//         const { error } = await supabase.from("platform_users").insert([
//           { unique_id, name: adminName, email: adminEmail, password, role },
//         ]);
//         if (error) throw error;

//         Alert.alert("Admin created successfully");
//         setIsSignup(false);
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Signup failed", err.message);
//     }
//   };

//   // =================== LOGIN =====================
//   const handleLogin = async () => {
//     if (!uniqueId || !password) {
//       return Alert.alert("Fill all fields");
//     }

//     setLoading(true);

//     // Select table based on role
//     let table = "";
//     if (role === "admin") table = "platform_users";
//     else if (role === "merchant") table = "platform_merchants";
//     else table = "platform_riders";

//     try {
//       const { data, error } = await supabase
//         .from(table)
//         .select("*")
//         .eq("unique_id", uniqueId)
//         .eq("password", password)
//         .single();

//       setLoading(false);

//       if (error || !data) {
//         return Alert.alert("Invalid credentials");
//       }

//       // Save user in AsyncStorage with role prefix
//       await AsyncStorage.setItem(`${role}_user`, JSON.stringify(data));

//       // Show welcome message (fallback for missing name fields)
//       const displayName =
//         data.name || data.username || data.full_name || "User";
//       Alert.alert(`Welcome ${displayName}`);

//       // 🔥 CRITICAL CHANGE: Use the new callback instead of direct navigation
//       if (onLoginSuccess) {
//         onLoginSuccess(role);
//       } else {
//         // Fallback for backward compatibility (though this shouldn't be used)
//         console.warn("onLoginSuccess callback not provided. Using legacy navigation.");
//         if (role === "admin") {
//           navigation.navigate("Admin");
//         } else if (role === "merchant") {
//           navigation.navigate("Merchant");
//         } else {
//           navigation.navigate("Rider");
//         }
//       }

//     } catch (err) {
//       setLoading(false);
//       console.error("Login error:", err);
//       Alert.alert("Login failed", err.message || "Something went wrong");
//     }
//   };

//   // =================== DEMO LOGIN FUNCTIONS (FOR TESTING) =====================
//   // const handleDemoLogin = (demoRole) => {
//   //   Alert.alert(
//   //     "Demo Login",
//   //     `Logging in as ${demoRole}`,
//   //     [
//   //       {
//   //         text: "Cancel",
//   //         style: "cancel"
//   //       },
//   //       {
//   //         text: "OK",
//   //         onPress: () => {
//   //           if (onLoginSuccess) {
//   //             onLoginSuccess(demoRole);
//   //           }
//   //         }
//   //       }
//   //     ]
//   //   );
//   // };

//   // =================== RENDER =====================
//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text
//         style={{
//           fontSize: 24,
//           fontWeight: "bold",
//           textAlign: "center",
//           marginBottom: 20,
//         }}
//       >
//         {isSignup ? "Signup" : "Login"}
//       </Text>

//       {/* Role Selection */}
//       <View style={{ marginBottom: 15 }}>
//         <Text>Role</Text>
//         <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//           {["admin", "merchant", "rider"].map((r) => (
//             <TouchableOpacity
//               key={r}
//               onPress={() => setRole(r)}
//               style={{
//                 padding: 10,
//                 backgroundColor: role === r ? "#2196F3" : "#ccc",
//                 borderRadius: 5,
//               }}
//             >
//               <Text style={{ color: "#fff" }}>{r}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>

//       {/* Demo Login Buttons (for testing purposes)
//       {!isSignup && (
//         <View style={{ marginBottom: 20 }}>
//           <Text style={{ textAlign: "center", marginBottom: 10, fontSize: 16, fontWeight: "bold" }}>
//             Quick Demo Login:
//           </Text>
//           <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//             <TouchableOpacity
//               onPress={() => handleDemoLogin("admin")}
//               style={{
//                 padding: 8,
//                 backgroundColor: "#FF6B6B",
//                 borderRadius: 5,
//                 minWidth: 70,
//               }}
//             >
//               <Text style={{ color: "#fff", textAlign: "center", fontSize: 12 }}>Admin</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               onPress={() => handleDemoLogin("rider")}
//               style={{
//                 padding: 8,
//                 backgroundColor: "#4ECDC4",
//                 borderRadius: 5,
//                 minWidth: 70,
//               }}
//             >
//               <Text style={{ color: "#fff", textAlign: "center", fontSize: 12 }}>Rider</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               onPress={() => handleDemoLogin("merchant")}
//               style={{
//                 padding: 8,
//                 backgroundColor: "#45B7D1",
//                 borderRadius: 5,
//                 minWidth: 70,
//               }}
//             >
//               <Text style={{ color: "#fff", textAlign: "center", fontSize: 12 }}>Merchant</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       )} */}

//       {/* Signup Section */}
//       {isSignup ? (
//         <>
//           {role === "rider" && (
//             <>
//               <TextInput
//                 placeholder="Full Name"
//                 value={usernameOrPhone}
//                 onChangeText={setUsernameOrPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={email}
//                 onChangeText={setEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Phone"
//                 value={phone}
//                 onChangeText={setPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//                 keyboardType="phone-pad"
//               />
//               <TextInput
//                 placeholder="Vehicle Number"
//                 value={vehicleNo}
//                 onChangeText={setVehicleNo}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="License Number"
//                 value={licenseNo}
//                 onChangeText={setLicenseNo}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />

//               <Button
//                 title="Pick Front Number Plate"
//                 onPress={() => pickImage("front")}
//               />
//               {frontNumberPlate?.uri && (
//                 <Image
//                   source={{ uri: frontNumberPlate.uri }}
//                   style={{ width: 150, height: 100, marginTop: 10 }}
//                 />
//               )}
//               <Button
//                 title="Pick Back Number Plate"
//                 onPress={() => pickImage("back")}
//               />
//               {backNumberPlate?.uri && (
//                 <Image
//                   source={{ uri: backNumberPlate.uri }}
//                   style={{ width: 150, height: 100, marginTop: 10 }}
//                 />
//               )}

//               <TextInput
//                 placeholder="Pincode"
//                 value={pincode}
//                 onChangeText={setPincode}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//                 keyboardType="number-pad"
//               />
//               <TextInput
//                 placeholder="District"
//                 value={district}
//                 editable={false}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                   backgroundColor: "#eee",
//                 }}
//               />
//               <TextInput
//                 placeholder="State"
//                 value={stateName}
//                 editable={false}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                   backgroundColor: "#eee",
//                 }}
//               />
//             </>
//           )}

//           {role === "merchant" && (
//             <>
//               <TextInput
//                 placeholder="Merchant Name"
//                 value={merchantName}
//                 onChangeText={setMerchantName}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Username"
//                 value={usernameOrPhone}
//                 onChangeText={setUsernameOrPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={email}
//                 onChangeText={setEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Phone"
//                 value={phone}
//                 onChangeText={setPhone}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//             </>
//           )}

//           {role === "admin" && (
//             <>
//               <TextInput
//                 placeholder="Full Name"
//                 value={adminName}
//                 onChangeText={setAdminName}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//               <TextInput
//                 placeholder="Email"
//                 value={adminEmail}
//                 onChangeText={setAdminEmail}
//                 style={{
//                   borderWidth: 1,
//                   padding: 10,
//                   marginBottom: 10,
//                 }}
//               />
//             </>
//           )}

//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <TextInput
//             placeholder="Confirm Password"
//             value={confirmPassword}
//             onChangeText={setConfirmPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <Button title="Signup" onPress={handleSignup} />
//           <TouchableOpacity
//             onPress={() => setIsSignup(false)}
//             style={{ marginTop: 10 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Already have an account? Login
//             </Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <>
//           <TextInput
//             placeholder="Unique ID"
//             value={uniqueId}
//             onChangeText={setUniqueId}
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//             }}
//           />
//           {loading ? (
//             <ActivityIndicator size="large" />
//           ) : (
//             <Button title="Login" onPress={handleLogin} />
//           )}
//           <TouchableOpacity
//             onPress={() => setIsSignup(true)}
//             style={{ marginTop: 10 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Don't have an account? Signup
//             </Text>
//           </TouchableOpacity>
//         </>
//       )}
//     </ScrollView>
//   );
// };

// export default UserLoginScreen;
//version3
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   Button,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { supabase } from "../../supabase";

// const UserLoginScreen = ({ navigation, onLoginSuccess }) => {
//   const [role, setRole] = useState("rider");
//   const [isSignup, setIsSignup] = useState(false);
//   const [uniqueId, setUniqueId] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const [usernameOrPhone, setUsernameOrPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [licenseNo, setLicenseNo] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [district, setDistrict] = useState("");
//   const [location, setLocation] = useState("Bulandshahr");

//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);

//   const [merchantName, setMerchantName] = useState("");
//   const [idType, setIdType] = useState("");
//   const [idNumber, setIdNumber] = useState("");

//   const [adminName, setAdminName] = useState("");
//   const [adminEmail, setAdminEmail] = useState("");

//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(
//         `https://api.postalpincode.in/pincode/${pin}`
//       );
//       if (res.data[0].Status === "Success") {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict("");
//         setStateName("");
//         Alert.alert("Invalid Pincode");
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert("Failed to fetch location");
//     }
//   };

//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict("");
//       setStateName("");
//     }
//   }, [pincode]);

//   const pickImage = (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert("Error picking image:", response.errorMessage);
//         return;
//       }
//       const asset = response.assets && response.assets[0];
//       if (!asset) return;
//       if (type === "front") setFrontNumberPlate(asset);
//       else if (type === "back") setBackNumberPlate(asset);
//     });
//   };

//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       if (!file?.uri) throw new Error("File URI missing");
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error } = await supabase.storage
//         .from("numberplate")
//         .upload(fileName, blob, { upsert: true });
//       if (error) throw error;

//       const { data: urlData } = supabase.storage
//         .from("numberplate")
//         .getPublicUrl(fileName);
//       return urlData.publicUrl;
//     } catch (err) {
//       console.error(err);
//       throw err;
//     }
//   };

//   const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   const isValidPhone = (phone) => /^\d{10}$/.test(phone);

//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword) {
//       return Alert.alert("Passwords do not match");
//     }

//     const unique_id = Date.now().toString();

//     try {
//       if (role === "rider") {
//         if (!frontNumberPlate || !backNumberPlate)
//           return Alert.alert("Upload front and back number plate");

//         const frontFileName = `front_${unique_id}.jpg`;
//         const backFileName = `back_${unique_id}.jpg`;
//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);

//         const { error } = await supabase.from("rider_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       }
//       // Merchant and admin signup similar
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Signup failed", err.message);
//     }
//   };

//   const handleLogin = async () => {
//     if (!uniqueId || !password) {
//       return Alert.alert("Fill all fields");
//     }

//     setLoading(true);

//     let table = "";
//     if (role === "admin") table = "platform_users";
//     else if (role === "merchant") table = "platform_merchants";
//     else table = "platform_riders";

//     try {
//       const { data, error } = await supabase
//         .from(table)
//         .select("*")
//         .eq("unique_id", uniqueId)
//         .eq("password", password)
//         .single();

//       setLoading(false);

//       if (error || !data) {
//         return Alert.alert("Invalid credentials");
//       }

//       await AsyncStorage.setItem(`${role}_user`, JSON.stringify(data));

//       const displayName = data.name || data.username || data.full_name || "User";
//       Alert.alert(`Welcome ${displayName}`);

//       if (onLoginSuccess) {
//         onLoginSuccess(role, data); // pass role + user object
//       }
//     } catch (err) {
//       setLoading(false);
//       console.error("Login error:", err);
//       Alert.alert("Login failed", err.message || "Something went wrong");
//     }
//   };

//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text style={{ fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 }}>
//         {isSignup ? "Signup" : "Login"}
//       </Text>

//       <View style={{ marginBottom: 15 }}>
//         <Text>Role</Text>
//         <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//           {["admin", "merchant", "rider"].map((r) => (
//             <TouchableOpacity
//               key={r}
//               onPress={() => setRole(r)}
//               style={{
//                 padding: 10,
//                 backgroundColor: role === r ? "#2196F3" : "#ccc",
//                 borderRadius: 5,
//               }}
//             >
//               <Text style={{ color: "#fff" }}>{r}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>

//       {!isSignup ? (
//         <>
//           <TextInput
//             placeholder="Unique ID"
//             value={uniqueId}
//             onChangeText={setUniqueId}
//             style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
//           />
//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
//           />
//           {loading ? <ActivityIndicator size="large" /> : <Button title="Login" onPress={handleLogin} />}
//           <TouchableOpacity onPress={() => setIsSignup(true)} style={{ marginTop: 10 }}>
//             <Text style={{ color: "blue", textAlign: "center" }}>Don't have an account? Signup</Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <Button title="Signup" onPress={handleSignup} />
//       )}
//     </ScrollView>
//   );
// };

// export default UserLoginScreen;

//version4

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   Button,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { supabase } from "../../supabase";

// const UserLoginScreen = ({ navigation }) => {
//   const [role, setRole] = useState("rider");
//   const [isSignup, setIsSignup] = useState(false);
//   const [uniqueId, setUniqueId] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Rider-specific fields
//   const [usernameOrPhone, setUsernameOrPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [licenseNo, setLicenseNo] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [district, setDistrict] = useState("");
//   const [location, setLocation] = useState("Bulandshahr");

//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);

//   // Merchant / Admin fields
//   const [merchantName, setMerchantName] = useState("");
//   const [idType, setIdType] = useState("");
//   const [idNumber, setIdNumber] = useState("");
//   const [adminName, setAdminName] = useState("");
//   const [adminEmail, setAdminEmail] = useState("");

//   // 🔹 Fetch District & State from Pincode
//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
//       if (res.data[0].Status === "Success") {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict("");
//         setStateName("");
//         Alert.alert("Invalid Pincode");
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert("Failed to fetch location details");
//     }
//   };

//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict("");
//       setStateName("");
//     }
//   }, [pincode]);

//   // 🔹 Image Picker
//   const pickImage = (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert("Error picking image:", response.errorMessage);
//         return;
//       }
//       const asset = response.assets && response.assets[0];
//       if (!asset) return;
//       if (type === "front") setFrontNumberPlate(asset);
//       else if (type === "back") setBackNumberPlate(asset);
//     });
//   };

//   // 🔹 Upload image to Supabase Storage
//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       if (!file?.uri) throw new Error("File URI missing");
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error } = await supabase.storage
//         .from("numberplate")
//         .upload(fileName, blob, { upsert: true });
//       if (error) throw error;

//       const { data: urlData } = supabase.storage
//         .from("numberplate")
//         .getPublicUrl(fileName);

//       return urlData.publicUrl;
//     } catch (err) {
//       console.error("Upload error:", err);
//       throw err;
//     }
//   };

//   // 🔹 Signup Logic
//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword)
//       return Alert.alert("Passwords do not match");

//     const unique_id = Date.now().toString();

//     try {
//       if (role === "rider") {
//         if (!frontNumberPlate || !backNumberPlate)
//           return Alert.alert("Upload front and back number plate images");

//         const frontFileName = `front_${unique_id}.jpg`;
//         const backFileName = `back_${unique_id}.jpg`;

//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);

//         const { error } = await supabase.from("rider_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);

//         if (error) throw error;

//         Alert.alert("Signup request submitted. Please wait for admin approval.");
//         setIsSignup(false);
//       } else {
//         Alert.alert("Signup for this role is not implemented yet.");
//       }
//     } catch (err) {
//       console.error("Signup error:", err);
//       Alert.alert("Signup failed", err.message);
//     }
//   };

//   // 🔹 Login Logic
//   const handleLogin = async () => {
//     if (!uniqueId || !password) return Alert.alert("Fill all fields");

//     setLoading(true);

//     let table = "";
//     if (role === "admin") table = "platform_users";
//     else if (role === "merchant") table = "platform_merchants";
//     else table = "platform_riders";

//     try {
//       const { data, error } = await supabase
//         .from(table)
//         .select("*")
//         .eq("unique_id", uniqueId)
//         .eq("password", password)
//         .single();

//       setLoading(false);

//       if (error || !data) return Alert.alert("Invalid credentials");

//       await AsyncStorage.setItem(`${role}_user`, JSON.stringify(data));

//       const displayName = data.name || data.username || data.full_name || "User";
//       Alert.alert(`Welcome ${displayName}`);

//       // ✅ Navigate with userId
//       if (role === "merchant") {
//         navigation.navigate("MerchantDashboard", { userId: data.unique_id });
//       } else if (role === "rider") {
//         navigation.navigate("RiderDashboard", { userId: data.unique_id });
//       } else if (role === "admin") {
//         navigation.navigate("AdminDashboard", { userId: data.unique_id });
//       }
//     } catch (err) {
//       setLoading(false);
//       console.error("Login error:", err);
//       Alert.alert("Login failed", err.message || "Something went wrong");
//     }
//   };

//   // 🔹 UI
//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text
//         style={{
//           fontSize: 24,
//           fontWeight: "bold",
//           textAlign: "center",
//           marginBottom: 20,
//         }}
//       >
//         {isSignup ? "Signup" : "Login"}
//       </Text>

//       {/* Role Selection */}
//       <View style={{ marginBottom: 15 }}>
//         <Text style={{ fontSize: 16, marginBottom: 8 }}>Select Role:</Text>
//         <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//           {["admin", "merchant", "rider"].map((r) => (
//             <TouchableOpacity
//               key={r}
//               onPress={() => setRole(r)}
//               style={{
//                 padding: 10,
//                 backgroundColor: role === r ? "#2196F3" : "#ccc",
//                 borderRadius: 5,
//               }}
//             >
//               <Text style={{ color: "#fff", textTransform: "capitalize" }}>
//                 {r}
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>

//       {/* Login / Signup Form */}
//       {!isSignup ? (
//         <>
//           <TextInput
//             placeholder="Unique ID"
//             value={uniqueId}
//             onChangeText={setUniqueId}
//             style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
//           />
//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
//           />
//           {loading ? (
//             <ActivityIndicator size="large" color="#2196F3" />
//           ) : (
//             <Button title="Login" onPress={handleLogin} />
//           )}
//           <TouchableOpacity
//             onPress={() => setIsSignup(true)}
//             style={{ marginTop: 15 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Don't have an account? Signup
//             </Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <>
//           <Button title="Signup" onPress={handleSignup} />
//           <TouchableOpacity
//             onPress={() => setIsSignup(false)}
//             style={{ marginTop: 15 }}
//           >
//             <Text style={{ color: "blue", textAlign: "center" }}>
//               Already have an account? Login
//             </Text>
//           </TouchableOpacity>
//         </>
//       )}
//     </ScrollView>
//   );
// };

// export default UserLoginScreen;


//version 5
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   Button,
//   TouchableOpacity,
//   Image,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
// } from "react-native";
// import * as ImagePicker from "react-native-image-picker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { supabase } from "../../supabase"; // adjust path if needed

// const UserLoginScreen = ({ navigation }) => {
//   const [role, setRole] = useState("admin");
//   const [isSignup, setIsSignup] = useState(false);

//   // Common fields
//   const [uniqueId, setUniqueId] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Rider fields
//   const [usernameOrPhone, setUsernameOrPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [licenseNo, setLicenseNo] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [district, setDistrict] = useState("");
//   // <-- default empty so login validation works correctly
//   const [location, setLocation] = useState("Bulandshahr");

//   const [frontNumberPlate, setFrontNumberPlate] = useState(null);
//   const [backNumberPlate, setBackNumberPlate] = useState(null);

//   // Merchant fields
//   const [merchantName, setMerchantName] = useState("");
//   const [idType, setIdType] = useState("");
//   const [idNumber, setIdNumber] = useState("");

//   // Admin fields
//   const [adminName, setAdminName] = useState("");
//   const [adminEmail, setAdminEmail] = useState("");

//   // =================== LOCATION BY PIN =====================
//   const fetchLocationFromPincode = async (pin) => {
//     try {
//       const res = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
//       if (res.data[0].Status === "Success") {
//         const postOffice = res.data[0].PostOffice[0];
//         setDistrict(postOffice.District);
//         setStateName(postOffice.State);
//       } else {
//         setDistrict("");
//         setStateName("");
//         Alert.alert("Invalid Pincode");
//       }
//     } catch (error) {
//       console.error(error);
//       Alert.alert("Failed to fetch location");
//     }
//   };

//   useEffect(() => {
//     if (pincode.length === 6) fetchLocationFromPincode(pincode);
//     else {
//       setDistrict("");
//       setStateName("");
//     }
//   }, [pincode]);

//   // =================== IMAGE PICKER =====================
//   const pickImage = (type) => {
//     ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
//       if (response.didCancel) return;
//       if (response.errorCode) {
//         Alert.alert("Error picking image:", response.errorMessage);
//         return;
//       }
//       const asset = response.assets && response.assets[0];
//       if (!asset) return;
//       if (type === "front") setFrontNumberPlate(asset);
//       else if (type === "back") setBackNumberPlate(asset);
//     });
//   };

//   const uploadFileToSupabase = async (file, fileName) => {
//     try {
//       if (!file?.uri) throw new Error("File URI missing");
//       const response = await fetch(file.uri);
//       const blob = await response.blob();

//       const { error } = await supabase.storage.from("numberplate").upload(fileName, blob, { upsert: true });
//       if (error) throw error;

//       const { data: urlData } = supabase.storage.from("numberplate").getPublicUrl(fileName);
//       return urlData.publicUrl;
//     } catch (err) {
//       console.error(err);
//       throw err;
//     }
//   };

//   // =================== VALIDATION =====================
//   const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   const isValidPhone = (phone) => /^\d{10}$/.test(phone);

//   // =================== SIGNUP =====================
//   const handleSignup = async () => {
//     if (!password || password !== confirmPassword) {
//       return Alert.alert("Passwords do not match");
//     }

//     const unique_id = Date.now().toString();

//     try {
//       if (role === "rider") {
//         if (!frontNumberPlate || !backNumberPlate) return Alert.alert("Upload front and back number plate");

//         const frontFileName = `front_${unique_id}.jpg`;
//         const backFileName = `back_${unique_id}.jpg`;
//         const [frontUrl, backUrl] = await Promise.all([
//           uploadFileToSupabase(frontNumberPlate, frontFileName),
//           uploadFileToSupabase(backNumberPlate, backFileName),
//         ]);

//         const { error } = await supabase.from("rider_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             email,
//             phone,
//             password,
//             vehicle_number: vehicleNo,
//             driving_license_number: licenseNo,
//             front_number_plate_url: frontUrl,
//             back_number_plate_url: backUrl,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "merchant") {
//         const { error } = await supabase.from("merchant_requests").insert([
//           {
//             unique_id,
//             username: usernameOrPhone,
//             name: merchantName,
//             email,
//             phone,
//             password,
//             location,
//             district,
//             state: stateName,
//             pincode,
//             gst_number: idType === "gst" ? idNumber : null,
//             udyam_number: idType === "udyam" ? idNumber : null,
//             approved: false,
//           },
//         ]);
//         if (error) throw error;

//         Alert.alert("Signup request submitted. Wait for admin approval.");
//         setIsSignup(false);
//       } else if (role === "admin") {
//         const { error } = await supabase.from("platform_users").insert([
//           { unique_id, name: adminName, email: adminEmail, password, role },
//         ]);
//         if (error) throw error;

//         Alert.alert("Admin created successfully");
//         setIsSignup(false);
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Signup failed", err.message);
//     }
//   };

//   // =================== LOGIN =====================
//   const handleLogin = async () => {
//     // validation by role
//      if (!uniqueId || !password) {
//       return Alert.alert("Fill all fields");
//     }

//     setLoading(true);
//     // if (role === "admin") {
//     //   if (!uniqueId.trim() || !password) {
//     //     return Alert.alert("Please enter Unique ID and Password");
//     //   }
//     // } else {
//     //   if (!uniqueId.trim() || !password || !location.trim()) {
//     //     return Alert.alert("Please enter Unique ID, Password, and Location");
//     //   }
//     // }


//     let table = "";
//     if (role === "admin") table = "platform_users";
//     else if (role === "merchant") table = "platform_merchants";
//     else table = "platform_riders";


//     try {
//       const { data, error } = await supabase
//         .from(table)
//         .select("*")
//         .eq("unique_id", uniqueId)
//         .eq("password", password)
//         .single();
//       setLoading(false);

//       if (error || !data) {
//         setLoading(false);
//         return Alert.alert("Invalid credentials");
//       }

//       // attach location for merchant/rider and save locally
//       const userData = role === "admin" ? data : { ...data, location: location.trim() };
//       await AsyncStorage.setItem('${role}_user', JSON.stringify(userData));

//       const displayName = data.name || data.username || data.full_name || "User";
//       setLoading(false);
//       Alert.alert(`Welcome ${displayName}`);
      
//       // navigate and pass location for merchant/rider
//       if (role === "admin") {
//         navigation.navigate("AdminDashboard", { userId: data.unique_id });
//       } else if (role === "merchant") {
//         navigation.navigate("MerchantDashboard", { userId: data.unique_id, location: location.trim() });
//       } else {
//         navigation.navigate("RiderDashboard", { userId: data.unique_id });
//       }
//     } catch (err) {
//       console.error("Login error:", err);
//       setLoading(false);
//       Alert.alert("Login failed", err.message || "Something went wrong");
//     }
//   };

//   // =================== RENDER =====================
//   return (
//     <ScrollView contentContainerStyle={{ padding: 20 }}>
//       <Text style={{ fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 }}>
//         {isSignup ? "Signup" : "Login"}
//       </Text>

//       {/* Role Selection */}
//       <View style={{ marginBottom: 15 }}>
//         <Text style={{ marginBottom: 8 }}>Role</Text>
//         <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
//           {["admin", "merchant", "rider"].map((r) => (
//             <TouchableOpacity
//               key={r}
//               onPress={() => {
//                 setRole(r);
//                 // clear fields likely affected by role
                
//               }}
//               style={{
//                 padding: 10,
//                 backgroundColor: role === r ? "#2196F3" : "#ccc",
//                 borderRadius: 5,
//                 minWidth: 90,
//                 alignItems: "center",
//               }}
//             >
//               <Text style={{ color: "#fff", textTransform: "capitalize" }}>{r}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>

//       {/* LOGIN SECTION */}
//       {!isSignup ? (
//         <>
//           <TextInput
//             placeholder="Unique ID"
//             value={uniqueId}
//             onChangeText={setUniqueId}
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//               borderRadius: 6,
//             }}
//             autoCapitalize="none"
//           />

//           <TextInput
//             placeholder="Password"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={{
//               borderWidth: 1,
//               padding: 10,
//               marginBottom: 10,
//               borderRadius: 6,
//             }}
//           />

//           {/* Location field shown only for merchant & rider */}
//           {(role === "merchant" || role === "rider") && (
//             <TextInput
//               placeholder="Enter Location (city / area)"
//               value={location}
//               onChangeText={setLocation}
//               style={{
//                 borderWidth: 1,
//                 padding: 10,
//                 marginBottom: 10,
//                 borderRadius: 6,
//               }}
//             />
//           )}

//           {loading ? <ActivityIndicator size="large" /> : <Button title="Login" onPress={handleLogin} />}

//           <TouchableOpacity onPress={() => setIsSignup(true)} style={{ marginTop: 10 }}>
//             <Text style={{ color: "blue", textAlign: "center" }}>Don't have an account? Signup</Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         // =================== SIGNUP SECTION ===================
//         <>
//           {role === "rider" && (
//             <>
//               <TextInput placeholder="Full Name" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
//               <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="phone-pad" />
//               <TextInput placeholder="Vehicle Number" value={vehicleNo} onChangeText={setVehicleNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="License Number" value={licenseNo} onChangeText={setLicenseNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />

//               <Button title="Pick Front Number Plate" onPress={() => pickImage("front")} />
//               {frontNumberPlate?.uri && <Image source={{ uri: frontNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}
//               <Button title="Pick Back Number Plate" onPress={() => pickImage("back")} />
//               {backNumberPlate?.uri && <Image source={{ uri: backNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}

//               <TextInput placeholder="Pincode" value={pincode} onChangeText={setPincode} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="number-pad" />
//               <TextInput placeholder="District" value={district} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: "#eee" }} />
//               <TextInput placeholder="State" value={stateName} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: "#eee" }} />
//               <TextInput placeholder="Location" value={location} onChangeText={setLocation} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//             </>
//           )}

//           {role === "merchant" && (
//             <>
//               <TextInput placeholder="Merchant Name" value={merchantName} onChangeText={setMerchantName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Username" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
//               <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="phone-pad" />
//               <TextInput placeholder="Location" value={location} onChangeText={setLocation} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//             </>
//           )}

//           {role === "admin" && (
//             <>
//               <TextInput placeholder="Full Name" value={adminName} onChangeText={setAdminName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//               <TextInput placeholder="Email" value={adminEmail} onChangeText={setAdminEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
//             </>
//           )}

//           <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           <TextInput placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
//           <Button title="Signup" onPress={handleSignup} />
//           <TouchableOpacity onPress={() => setIsSignup(false)} style={{ marginTop: 10 }}>
//             <Text style={{ color: "blue", textAlign: "center" }}>Already have an account? Login</Text>
//           </TouchableOpacity>
//         </>
//       )}
//     </ScrollView>
//   );
// };

// export default UserLoginScreen;


//version6
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "react-native-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { supabase } from "../../supabase"; // adjust path if needed

const UserLoginScreen = ({ navigation, onLoginSuccess }) => {
  const [role, setRole] = useState("admin");
  const [isSignup, setIsSignup] = useState(false);

  // Common fields
  const [uniqueId, setUniqueId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Rider fields
  const [usernameOrPhone, setUsernameOrPhone] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [pincode, setPincode] = useState("");
  const [stateName, setStateName] = useState("");
  const [district, setDistrict] = useState("");
  // <-- default empty so login validation works correctly
  const [location, setLocation] = useState("Bulandshahr");

  const [frontNumberPlate, setFrontNumberPlate] = useState(null);
  const [backNumberPlate, setBackNumberPlate] = useState(null);

  // Merchant fields
  const [merchantName, setMerchantName] = useState("");
  const [idType, setIdType] = useState("");
  const [idNumber, setIdNumber] = useState("");

  // Admin fields
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  // =================== LOCATION BY PIN =====================
  const fetchLocationFromPincode = async (pin) => {
    try {
      const res = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
      if (res.data[0].Status === "Success") {
        const postOffice = res.data[0].PostOffice[0];
        setDistrict(postOffice.District);
        setStateName(postOffice.State);
      } else {
        setDistrict("");
        setStateName("");
        Alert.alert("Invalid Pincode");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Failed to fetch location");
    }
  };

  useEffect(() => {
    if (pincode.length === 6) fetchLocationFromPincode(pincode);
    else {
      setDistrict("");
      setStateName("");
    }
  }, [pincode]);

  // =================== IMAGE PICKER =====================
  const pickImage = (type) => {
    ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert("Error picking image:", response.errorMessage);
        return;
      }
      const asset = response.assets && response.assets[0];
      if (!asset) return;
      if (type === "front") setFrontNumberPlate(asset);
      else if (type === "back") setBackNumberPlate(asset);
    });
  };

  const uploadFileToSupabase = async (file, fileName) => {
    try {
      if (!file?.uri) throw new Error("File URI missing");
      const response = await fetch(file.uri);
      const blob = await response.blob();

      const { error } = await supabase.storage.from("numberplate").upload(fileName, blob, { upsert: true });
      if (error) throw error;

      const { data: urlData } = supabase.storage.from("numberplate").getPublicUrl(fileName);
      return urlData.publicUrl;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // =================== VALIDATION =====================
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = (phone) => /^\d{10}$/.test(phone);

  // =================== SIGNUP =====================
  const handleSignup = async () => {
    if (!password || password !== confirmPassword) {
      return Alert.alert("Passwords do not match");
    }

    const unique_id = Date.now().toString();

    try {
      if (role === "rider") {
        if (!frontNumberPlate || !backNumberPlate) return Alert.alert("Upload front and back number plate");

        const frontFileName = `front_${unique_id}.jpg`;
        const backFileName = `back_${unique_id}.jpg`;
        const [frontUrl, backUrl] = await Promise.all([
          uploadFileToSupabase(frontNumberPlate, frontFileName),
          uploadFileToSupabase(backNumberPlate, backFileName),
        ]);

        const { error } = await supabase.from("rider_requests").insert([
          {
            unique_id,
            username: usernameOrPhone,
            email,
            phone,
            password,
            vehicle_number: vehicleNo,
            driving_license_number: licenseNo,
            front_number_plate_url: frontUrl,
            back_number_plate_url: backUrl,
            location,
            district,
            state: stateName,
            pincode,
            approved: false,
          },
        ]);
        if (error) throw error;

        Alert.alert("Signup request submitted. Wait for admin approval.");
        setIsSignup(false);
      } else if (role === "merchant") {
        const { error } = await supabase.from("merchant_requests").insert([
          {
            unique_id,
            username: usernameOrPhone,
            name: merchantName,
            email,
            phone,
            password,
            location,
            district,
            state: stateName,
            pincode,
            gst_number: idType === "gst" ? idNumber : null,
            udyam_number: idType === "udyam" ? idNumber : null,
            approved: false,
          },
        ]);
        if (error) throw error;

        Alert.alert("Signup request submitted. Wait for admin approval.");
        setIsSignup(false);
      } else if (role === "admin") {
        const { error } = await supabase.from("platform_users").insert([
          { unique_id, name: adminName, email: adminEmail, password, role },
        ]);
        if (error) throw error;

        Alert.alert("Admin created successfully");
        setIsSignup(false);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Signup failed", err.message);
    }
  };

  // =================== LOGIN =====================
  const handleLogin = async () => {
    // validation by role
    if (!uniqueId || !password) {
      return Alert.alert("Fill all fields");
    }

    setLoading(true);

    let table = "";
    if (role === "admin") table = "platform_users";
    else if (role === "merchant") table = "platform_merchants";
    else table = "platform_riders";

    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("unique_id", uniqueId)
        .eq("password", password)
        .single();

      if (error || !data) {
        setLoading(false);
        return Alert.alert("Invalid credentials");
      }

      // attach location for merchant/rider and save locally
      const userData = role === "admin" ? data : { ...data, location: location.trim() };
      await AsyncStorage.setItem(`${role}_user`, JSON.stringify(userData));

      const displayName = data.name || data.username || data.full_name || "User";
      setLoading(false);
      Alert.alert(`Welcome ${displayName}`);
      
      // Use the onLoginSuccess callback instead of direct navigation
      if (onLoginSuccess) {
        onLoginSuccess(role, userData);
      }
    } catch (err) {
      console.error("Login error:", err);
      setLoading(false);
      Alert.alert("Login failed", err.message || "Something went wrong");
    }
  };

  // =================== RENDER =====================
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 }}>
        {isSignup ? "Signup" : "Login"}
      </Text>

      {/* Role Selection */}
      <View style={{ marginBottom: 15 }}>
        <Text style={{ marginBottom: 8 }}>Role</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
          {["admin", "merchant", "rider"].map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => {
                setRole(r);
                // clear fields likely affected by role
                
              }}
              style={{
                padding: 10,
                backgroundColor: role === r ? "#2196F3" : "#ccc",
                borderRadius: 5,
                minWidth: 90,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", textTransform: "capitalize" }}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* LOGIN SECTION */}
      {!isSignup ? (
        <>
          <TextInput
            placeholder="Unique ID"
            value={uniqueId}
            onChangeText={setUniqueId}
            style={{
              borderWidth: 1,
              padding: 10,
              marginBottom: 10,
              borderRadius: 6,
            }}
            autoCapitalize="none"
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={{
              borderWidth: 1,
              padding: 10,
              marginBottom: 10,
              borderRadius: 6,
            }}
          />

          {/* Location field shown only for merchant & rider */}
          {(role === "merchant" || role === "rider") && (
            <TextInput
              placeholder="Enter Location (city / area)"
              value={location}
              onChangeText={setLocation}
              style={{
                borderWidth: 1,
                padding: 10,
                marginBottom: 10,
                borderRadius: 6,
              }}
            />
          )}

          {loading ? <ActivityIndicator size="large" /> : <Button title="Login" onPress={handleLogin} />}

          <TouchableOpacity onPress={() => setIsSignup(true)} style={{ marginTop: 10 }}>
            <Text style={{ color: "blue", textAlign: "center" }}>Don't have an account? Signup</Text>
          </TouchableOpacity>
        </>
      ) : (
        // =================== SIGNUP SECTION ===================
        <>
          {role === "rider" && (
            <>
              <TextInput placeholder="Full Name" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
              <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
              <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="phone-pad" />
              <TextInput placeholder="Vehicle Number" value={vehicleNo} onChangeText={setVehicleNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
              <TextInput placeholder="License Number" value={licenseNo} onChangeText={setLicenseNo} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />

              <Button title="Pick Front Number Plate" onPress={() => pickImage("front")} />
              {frontNumberPlate?.uri && <Image source={{ uri: frontNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}
              <Button title="Pick Back Number Plate" onPress={() => pickImage("back")} />
              {backNumberPlate?.uri && <Image source={{ uri: backNumberPlate.uri }} style={{ width: 150, height: 100, marginTop: 10 }} />}

              <TextInput placeholder="Pincode" value={pincode} onChangeText={setPincode} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="number-pad" />
              <TextInput placeholder="District" value={district} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: "#eee" }} />
              <TextInput placeholder="State" value={stateName} editable={false} style={{ borderWidth: 1, padding: 10, marginBottom: 10, backgroundColor: "#eee" }} />
              <TextInput placeholder="Location" value={location} onChangeText={setLocation} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
            </>
          )}

          {role === "merchant" && (
            <>
              <TextInput placeholder="Merchant Name" value={merchantName} onChangeText={setMerchantName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
              <TextInput placeholder="Username" value={usernameOrPhone} onChangeText={setUsernameOrPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
              <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
              <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="phone-pad" />
              <TextInput placeholder="Location" value={location} onChangeText={setLocation} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
            </>
          )}

          {role === "admin" && (
            <>
              <TextInput placeholder="Full Name" value={adminName} onChangeText={setAdminName} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
              <TextInput placeholder="Email" value={adminEmail} onChangeText={setAdminEmail} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} keyboardType="email-address" />
            </>
          )}

          <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
          <TextInput placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
          <Button title="Signup" onPress={handleSignup} />
          <TouchableOpacity onPress={() => setIsSignup(false)} style={{ marginTop: 10 }}>
            <Text style={{ color: "blue", textAlign: "center" }}>Already have an account? Login</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

export default UserLoginScreen;
