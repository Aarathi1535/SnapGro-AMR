// import React from 'react';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { NavigationContainer } from '@react-navigation/native';
// import UserLoginScreen from '../screens/UserLoginScreen';
// import AdminDashboard from '../screens/AdminDashboard';
// import MerchantDashboard from '../screens/MerchantDashboard';
// import RiderDashboard from '../screens/RiderDashboard';
//
// const Stack = createNativeStackNavigator();
//
// export default function AppNavigator() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="Login" component={UserLoginScreen} />
//         <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
//         <Stack.Screen name="MerchantDashboard" component={MerchantDashboard} />
//         <Stack.Screen name="RiderDashboard" component={RiderDashboard} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// -----#new

// src/navigation/AppNavigator.jsx
// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
//
// // Make sure path matches your folder structure
// import UserLoginScreen from '../screens/admin/UserLoginScreen';
//
// const Stack = createNativeStackNavigator();
//
// export default function AppNavigator() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Login">
//         <Stack.Screen
//           name="Login"
//           component={UserLoginScreen}
//           options={{ headerShown: false }} // Hide top header
//         />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// -----------------

// navigation.jsx
// import React from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
//
// //  Screens
// import UserLoginScreen from "../screens/admin/UserLoginScreen";
// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrderManagement1 from "../screens/admin/OrderManagement1";
//
// // Dummy placeholder screens (replace with your real ones later)
// import { View, Text } from "react-native";
//
// const Stack = createNativeStackNavigator();
//
// // Simple placeholder component
// const Placeholder = ({ route }) => (
//   <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
//     <Text style={{ fontSize: 20 }}>{route.name}</Text>
//   </View>
// );
//
// export default function AppNavigator() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Login">
//         {/* 🔹 Login Screen */}
//         <Stack.Screen
//           name="Login"
//           component={UserLoginScreen}
//           options={{ headerShown: false }}
//         />
//
//         {/* 🔹 Admin Dashboard */}
//         <Stack.Screen
//           name="AdminDashboard"
//           component={AdminDashboard}
//           options={{ headerShown: false }} // Full screen
//         />
//
//         {/* 🔹 Order Management (your OrderManagement1.jsx) */}
//                 <Stack.Screen
//                   name="OrdersScreen"
//                   component={OrderManagement1}
//                   options={{ title: "Order Management" }}
//                 />
//
//         {/* 🔹 Add other routes used in AdminDashboard */}
//            <Stack.Screen name="OrdersScreens" component={Placeholder} />
//            <Stack.Screen name="ChatScreen" component={Placeholder} />
//            <Stack.Screen name="UserList" component={Placeholder} />
//            <Stack.Screen name="AdminUsers" component={Placeholder} />
//            <Stack.Screen name="ManageProducts" component={Placeholder} />
//            <Stack.Screen name="UsersPage" component={Placeholder} />
//            <Stack.Screen name="RiderApproval" component={Placeholder} />
//            <Stack.Screen name="RiderMerchantDetails" component={Placeholder} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// ------------

// AppNavigator.jsx
//06-10-2025
// import React from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// // Screens
// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrdersScreen from "../screens/admin/OrderManagement1";
// import ChatScreen from "../screens/admin/ChatScreen";
// import UserList from "../screens/admin/UserList";
// import AdminUsers from "../screens/admin/AdminUsersPage";
// import ManageProducts from "../screens/admin/ProductManagement";
// import UsersPage from "../screens/admin/CreateUserPage";
// import RiderApproval from "../screens/admin/RiderApprovalPanel";
// import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";
// import UserLogin from "../screens/admin/UserLoginScreen"; 
// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// function AdminDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="Login">
//       <Drawer.Screen name="Login" component={UserLogin} />
//       <Drawer.Screen name="Dashboard" component={AdminDashboard} />
//       <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
//       <Drawer.Screen name="ChatScreen" component={ChatScreen} />
//       <Drawer.Screen name="UserList" component={UserList} />
//       <Drawer.Screen name="AdminUsers" component={AdminUsers} />
//       <Drawer.Screen name="ManageProducts" component={ManageProducts} />
//       <Drawer.Screen name="UsersPage" component={UsersPage} />
//       <Drawer.Screen name="RiderApproval" component={RiderApproval} />
//       <Drawer.Screen
//         name="RiderMerchantDetails"
//         component={RiderMerchantDetails}
//       />
//     </Drawer.Navigator>
//   );
// }

// export default function AppNavigator() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {/* Drawer inside Stack */}
//         <Stack.Screen name="AdminDrawer" component={AdminDrawer} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


//Version2
// import React, { useState } from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// // Admin Screens
// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrdersScreen from "../screens/admin/OrderManagement1";
// import ChatScreen from "../screens/admin/ChatScreen";
// import UserList from "../screens/admin/UserList";
// import AdminUsers from "../screens/admin/AdminUsersPage";
// import ManageProducts from "../screens/admin/ProductManagement";
// import UsersPage from "../screens/admin/CreateUserPage";
// import RiderApproval from "../screens/admin/RiderApprovalPanel";
// import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";
// import UserLogin from "../screens/admin/UserLoginScreen";

// // Rider Screens
// import RiderDashboard from "../screens/rider/RiderDashboard";
// import ChatRider from "../screens/rider/ChatRider";
// import RiderEarnings from "../screens/rider/RiderEarnings";
// import RiderOrders from "../screens/rider/RiderProfile";
// import RiderProfile from "../screens/rider/RiderProfile";
// import RiderSidebar from "../screens/rider/RiderSidebar";

// // Merchant Screens
// import MerchantDashboard from "../screens/merchant/MerchantDashboard";
// import AddProducts from "../screens/merchant/AddProducts";
// import ChatMerchant from "../screens/merchant/ChatMerchant";
// import MerchantHeader from "../screens/merchant/MerchantHeader";
// import MerchantOrders from "../screens/merchant/MerchantOrders";
// import MerchantSidebar from "../screens/merchant/MerchantSidebar";

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// /* ----------- DRAWERS FOR DIFFERENT ROLES ----------- */

// // 🟦 Admin Drawer
// function AdminDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="AdminDashboard">
//       <Drawer.Screen name="AdminDashboard" component={AdminDashboard} />
//       <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
//       <Drawer.Screen name="ChatScreen" component={ChatScreen} />
//       <Drawer.Screen name="UserList" component={UserList} />
//       <Drawer.Screen name="AdminUsers" component={AdminUsers} />
//       <Drawer.Screen name="ManageProducts" component={ManageProducts} />
//       <Drawer.Screen name="UsersPage" component={UsersPage} />
//       <Drawer.Screen name="RiderApproval" component={RiderApproval} />
//       <Drawer.Screen name="RiderMerchantDetails" component={RiderMerchantDetails} />
//     </Drawer.Navigator>
//   );
// }

// // 🟩 Rider Drawer
// function RiderDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="RiderDashboard">
//       <Drawer.Screen name="RiderDashboard" component={RiderDashboard} />
//       <Drawer.Screen name="ChatRider" component={ChatRider} />
//       <Drawer.Screen name="RiderEarnings" component={RiderEarnings} />
//       <Drawer.Screen name="RiderOrders" component={RiderOrders} />
//       <Drawer.Screen name="RiderProfile" component={RiderProfile} />
//     </Drawer.Navigator>
//   );
// }

// // 🟧 Merchant Drawer
// function MerchantDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="MerchantDashboard">
//       <Drawer.Screen name="MerchantDashboard" component={MerchantDashboard} />
//       <Drawer.Screen name="MerchantOrders" component={MerchantOrders} />
//       <Drawer.Screen name="ChatMerchant" component={ChatMerchant} />
//       <Drawer.Screen name="AddProducts" component={AddProducts} />
//     </Drawer.Navigator>
//   );
// }

// /* ----------- MAIN NAVIGATION FLOW ----------- */
// export default function AppNavigator() {
//   const [userRole, setUserRole] = useState(null);

//   const handleLoginSuccess = (role) => {
//     setUserRole(role);
//   };

//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {!userRole ? (
//           // Show login screen when not authenticated
//           <Stack.Screen name="Login">
//             {(props) => (
//               <UserLogin {...props} onLoginSuccess={handleLoginSuccess} />
//             )}
//           </Stack.Screen>
//         ) : (
//           // Show role-based drawer when authenticated
//           <>
//             {userRole === "admin" && (
//               <Stack.Screen name="Admin" component={AdminDrawer} />
//             )}
//             {userRole === "rider" && (
//               <Stack.Screen name="Rider" component={RiderDrawer} />
//             )}
//             {userRole === "merchant" && (
//               <Stack.Screen name="Merchant" component={MerchantDrawer} />
//             )}
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

//version2
// import React, { useState } from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// import UserLoginScreen from "../screens/admin/UserLoginScreen";
// import RiderDashboard from "../screens/rider/RiderDashboard";
// import RiderEarnings from "../screens/rider/RiderEarnings";
// import RiderOrders from "../screens/rider/RiderOrders";
// import RiderProfile from "../screens/rider/RiderProfile";
// import ChatRider from "../screens/rider/ChatRider";

// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrdersScreen from "../screens/admin/OrderManagement1";
// import ChatScreen from "../screens/admin/ChatScreen";
// import UserList from "../screens/admin/UserList";
// import AdminUsers from "../screens/admin/AdminUsersPage";
// import ManageProducts from "../screens/admin/ProductManagement";
// import UsersPage from "../screens/admin/CreateUserPage";
// import RiderApproval from "../screens/admin/RiderApprovalPanel";
// import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";

// import MerchantDashboard from "../screens/merchant/MerchantDashboard";
// import AddProducts from "../screens/merchant/AddProducts";
// import ChatMerchant from "../screens/merchant/ChatMerchant";
// import MerchantOrders from "../screens/merchant/MerchantOrders";

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// function AdminDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="AdminDashboard">
//       <Drawer.Screen name="AdminDashboard" component={AdminDashboard} />
//       <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
//       <Drawer.Screen name="ChatScreen" component={ChatScreen} />
//       <Drawer.Screen name="UserList" component={UserList} />
//       <Drawer.Screen name="AdminUsers" component={AdminUsers} />
//       <Drawer.Screen name="ManageProducts" component={ManageProducts} />
//       <Drawer.Screen name="UsersPage" component={UsersPage} />
//       <Drawer.Screen name="RiderApproval" component={RiderApproval} />
//       <Drawer.Screen name="RiderMerchantDetails" component={RiderMerchantDetails} />
//     </Drawer.Navigator>
//   );
// }

// function RiderDrawer({ currentUser }) {
//   return (
//     <Drawer.Navigator initialRouteName="RiderDashboard">
//       <Drawer.Screen name="RiderDashboard">
//         {(props) => <RiderDashboard {...props} currentUser={currentUser} />}
//       </Drawer.Screen>
//       <Drawer.Screen name="ChatRider" component={ChatRider} />
//       <Drawer.Screen name="RiderEarnings" component={RiderEarnings} />
//       <Drawer.Screen name="RiderOrders" component={RiderOrders} />
//       <Drawer.Screen name="RiderProfile" component={RiderProfile} />
//     </Drawer.Navigator>
//   );
// }

// function MerchantDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="MerchantDashboard">
//       <Drawer.Screen name="MerchantDashboard" component={MerchantDashboard} />
//       <Drawer.Screen name="MerchantOrders" component={MerchantOrders} />
//       <Drawer.Screen name="ChatMerchant" component={ChatMerchant} />
//       <Drawer.Screen name="AddProducts" component={AddProducts} />
//     </Drawer.Navigator>
//   );
// }

// export default function AppNavigator() {
//   const [userRole, setUserRole] = useState(null);
//   const [currentUser, setCurrentUser] = useState(null);

//   const handleLoginSuccess = (role, user) => {
//     setUserRole(role);
//     setCurrentUser(user); // Store logged-in user
//   };

//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {!userRole ? (
//           <Stack.Screen name="Login">
//             {(props) => (
//               <UserLoginScreen {...props} onLoginSuccess={handleLoginSuccess} />
//             )}
//           </Stack.Screen>
//         ) : (
//           <>
//             {userRole === "admin" && (
//               <Stack.Screen name="Admin" component={AdminDrawer} />
//             )}
//             {userRole === "rider" && (
//               <Stack.Screen name="Rider">
//                 {(props) => <RiderDrawer {...props} currentUser={currentUser} />}
//               </Stack.Screen>
//             )}
//             {userRole === "merchant" && (
//               <Stack.Screen name="Merchant" component={MerchantDrawer} />
//             )}
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


// navigation/AppNavigator.jsx
// import React, { useState } from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// // Admin imports
// import UserLoginScreen from "../screens/admin/UserLoginScreen";
// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrdersScreen from "../screens/admin/OrderManagement1";
// import ChatScreen from "../screens/admin/ChatScreen";
// import UserList from "../screens/admin/UserList";
// import AdminUsers from "../screens/admin/AdminUsersPage";
// import ManageProducts from "../screens/admin/ProductManagement";
// import UsersPage from "../screens/admin/CreateUserPage";
// import RiderApproval from "../screens/admin/RiderApprovalPanel";
// import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";

// // Rider imports
// import RiderDashboard from "../screens/rider/RiderDashboard";
// import RiderEarnings from "../screens/rider/RiderEarnings";
// import RiderOrders from "../screens/rider/RiderOrders";
// import RiderProfile from "../screens/rider/RiderProfile";
// import ChatRider from "../screens/rider/ChatRider";

// // Merchant imports
// import MerchantDashboard from "../screens/merchant/MerchantDashboard";
// import MerchantOrders from "../screens/merchant/MerchantOrders";
// import ChatMerchant from "../screens/merchant/ChatMerchant";
// import AddProducts from "../screens/merchant/AddProducts";

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// /* ADMIN DRAWER */
// function AdminDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="AdminDashboard">
//       <Drawer.Screen name="AdminDashboard" component={AdminDashboard} />
//       <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
//       <Drawer.Screen name="ChatScreen" component={ChatScreen} />
//       <Drawer.Screen name="UserList" component={UserList} />
//       <Drawer.Screen name="AdminUsers" component={AdminUsers} />
//       <Drawer.Screen name="ManageProducts" component={ManageProducts} />
//       <Drawer.Screen name="UsersPage" component={UsersPage} />
//       <Drawer.Screen name="RiderApproval" component={RiderApproval} />
//       <Drawer.Screen name="RiderMerchantDetails" component={RiderMerchantDetails} />
//     </Drawer.Navigator>
//   );
// }

// /* RIDER DRAWER */
// function RiderDrawer({ currentUser }) {
//   return (
//     <Drawer.Navigator initialRouteName="RiderDashboard">
//       <Drawer.Screen name="RiderDashboard">
//         {(props) => <RiderDashboard {...props} currentUser={currentUser} />}
//       </Drawer.Screen>
//       <Drawer.Screen name="ChatRider" component={ChatRider} />
//       <Drawer.Screen name="RiderEarnings" component={RiderEarnings} />
//       <Drawer.Screen name="RiderOrders" component={RiderOrders} />
//       <Drawer.Screen name="RiderProfile" component={RiderProfile} />
//     </Drawer.Navigator>
//   );
// }

// /* MERCHANT DRAWER */
// function MerchantDrawer({ currentUser }) {
//   return (
//     <Drawer.Navigator initialRouteName="MerchantDashboard">
//       <Drawer.Screen name="MerchantDashboard">
//         {(props) => (
//           <MerchantDashboard {...props} userId={currentUser?.unique_id} />
//         )}
//       </Drawer.Screen>
//       <Drawer.Screen name="MerchantOrders" component={MerchantOrders} />
//       <Drawer.Screen name="ChatMerchant" component={ChatMerchant} />
//       <Drawer.Screen name="AddProducts" component={AddProducts} />
//     </Drawer.Navigator>
//   );
// }

// /* MAIN APP NAVIGATOR */
// export default function AppNavigator() {
//   const [userRole, setUserRole] = useState(null);
//   const [currentUser, setCurrentUser] = useState(null);

//   const handleLoginSuccess = (role, user) => {
//     setUserRole(role);
//     setCurrentUser(user);
//   };

//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {!userRole ? (
//           <Stack.Screen name="Login">
//             {(props) => (
//               <UserLoginScreen {...props} onLoginSuccess={handleLoginSuccess} />
//             )}
//           </Stack.Screen>
//         ) : (
//           <>
//             {userRole === "admin" && (
//               <Stack.Screen name="Admin" component={AdminDrawer} />
//             )}
//             {userRole === "rider" && (
//               <Stack.Screen name="Rider">
//                 {(props) => <RiderDrawer {...props} currentUser={currentUser} />}
//               </Stack.Screen>
//             )}
//             {userRole === "merchant" && (
//               <Stack.Screen name="Merchant">
//                 {(props) => (
//                   <MerchantDrawer {...props} currentUser={currentUser} />
//                 )}
//               </Stack.Screen>
//             )}
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


//version3
// import React, { useState } from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// // Admin imports
// import UserLoginScreen from "../screens/admin/UserLoginScreen";
// import AdminDashboard from "../screens/admin/AdminDashboard";
// import OrdersScreen from "../screens/admin/OrderManagement1";
// import ChatScreen from "../screens/admin/ChatScreen";
// import UserList from "../screens/admin/UserList";
// import AdminUsers from "../screens/admin/AdminUsersPage";
// import ManageProducts from "../screens/admin/ProductManagement";
// import UsersPage from "../screens/admin/CreateUserPage";
// import RiderApproval from "../screens/admin/RiderApprovalPanel";
// import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";

// // Rider imports
// import RiderDashboard from "../screens/rider/RiderDashboard";
// import RiderEarnings from "../screens/rider/RiderEarnings";
// import RiderOrders from "../screens/rider/RiderOrders";
// import RiderProfile from "../screens/rider/RiderProfile";
// import ChatRider from "../screens/rider/ChatRider";

// // Merchant imports
// import MerchantDashboard from "../screens/merchant/MerchantDashboard";
// import MerchantOrders from "../screens/merchant/MerchantOrders";
// import ChatMerchant from "../screens/merchant/ChatMerchant";
// import AddProducts from "../screens/merchant/AddProducts";

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// /* ------------------- ADMIN DRAWER ------------------- */
// function AdminDrawer() {
//   return (
//     <Drawer.Navigator initialRouteName="AdminDashboard">
//       <Drawer.Screen name="AdminDashboard" component={AdminDashboard} />
//       <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
//       <Drawer.Screen name="ChatScreen" component={ChatScreen} />
//       <Drawer.Screen name="UserList" component={UserList} />
//       <Drawer.Screen name="AdminUsers" component={AdminUsers} />
//       <Drawer.Screen name="ManageProducts" component={ManageProducts} />
//       <Drawer.Screen name="UsersPage" component={UsersPage} />
//       <Drawer.Screen name="RiderApproval" component={RiderApproval} />
//       <Drawer.Screen
//         name="RiderMerchantDetails"
//         component={RiderMerchantDetails}
//       />
//     </Drawer.Navigator>
//   );
// }

// /* ------------------- RIDER DRAWER ------------------- */
// function RiderDrawer({ currentUser }) {
//   return (
//     <Drawer.Navigator initialRouteName="RiderDashboard">
//       <Drawer.Screen name="RiderDashboard">
//         {(props) => (
//           <RiderDashboard {...props} userId={currentUser?.unique_id} />
//         )}
//       </Drawer.Screen>
//       <Drawer.Screen name="ChatRider" component={ChatRider} />
//       <Drawer.Screen name="RiderEarnings" component={RiderEarnings} />
//       <Drawer.Screen name="RiderOrders" component={RiderOrders} />
//       <Drawer.Screen name="RiderProfile" component={RiderProfile} />
//     </Drawer.Navigator>
//   );
// }

// /* ------------------- MERCHANT DRAWER ------------------- */
// function MerchantDrawer({ currentUser }) {
//   return (
//     <Drawer.Navigator initialRouteName="MerchantDashboard">
//       <Drawer.Screen name="MerchantDashboard">
//         {(props) => (
//           <MerchantDashboard {...props} userId={currentUser?.unique_id} />
//         )}
//       </Drawer.Screen>
//       <Drawer.Screen name="MerchantOrders" component={MerchantOrders} />
//       <Drawer.Screen name="ChatMerchant" component={ChatMerchant} />
//       <Drawer.Screen name="AddProducts" component={AddProducts} />
//     </Drawer.Navigator>
//   );
// }

// /* ------------------- MAIN APP NAVIGATOR ------------------- */
// export default function AppNavigator() {
//   const [userRole, setUserRole] = useState(null);
//   const [currentUser, setCurrentUser] = useState(null);

//   // called after successful login
//   const handleLoginSuccess = (role, user) => {
//     setUserRole(role);
//     setCurrentUser(user);
//   };

//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {!userRole ? (
//           <Stack.Screen name="Login">
//             {(props) => (
//               <UserLoginScreen {...props} onLoginSuccess={handleLoginSuccess} />
//             )}
//           </Stack.Screen>
//         ) : (
//           <>
//             {userRole === "admin" && (
//               <Stack.Screen name="Admin" component={AdminDrawer} />
//             )}

//             {userRole === "rider" && (
//               <Stack.Screen name="Rider">
//                 {(props) => (
//                   <RiderDrawer {...props} currentUser={currentUser} />
//                 )}
//               </Stack.Screen>
//             )}

//             {userRole === "merchant" && (
//               <Stack.Screen name="Merchant">
//                 {(props) => (
//                   <MerchantDrawer {...props} currentUser={currentUser} />
//                 )}
//               </Stack.Screen>
//             )}
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


//version4
import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Admin imports
import UserLoginScreen from "../screens/admin/UserLoginScreen";
import AdminDashboard from "../screens/admin/AdminDashboard";
import OrdersScreen from "../screens/admin/OrderManagement1";
import ChatScreen from "../screens/admin/ChatScreen";
import UserList from "../screens/admin/UserList";
import AdminUsers from "../screens/admin/AdminUsersPage";
import ManageProducts from "../screens/admin/ProductManagement";
import UsersPage from "../screens/admin/CreateUserPage";
import RiderApproval from "../screens/admin/RiderApprovalPanel";
import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";

// Rider imports
import RiderDashboard from "../screens/rider/RiderDashboard";
import RiderEarnings from "../screens/rider/RiderEarnings";
import RiderOrders from "../screens/rider/RiderOrders";
import RiderProfile from "../screens/rider/RiderProfile";
import ChatRider from "../screens/rider/ChatRider";

// Merchant imports
import MerchantDashboard from "../screens/merchant/MerchantDashboard";
import MerchantOrders from "../screens/merchant/MerchantOrders";
import ChatMerchant from "../screens/merchant/ChatMerchant";
import AddProducts from "../screens/merchant/AddProducts";

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

/* ------------------- ADMIN DRAWER ------------------- */
function AdminDrawer() {
  return (
    <Drawer.Navigator initialRouteName="AdminDashboard">
      <Drawer.Screen name="AdminDashboard" component={AdminDashboard} />
      <Drawer.Screen name="OrdersScreen" component={OrdersScreen} />
      <Drawer.Screen name="ChatScreen" component={ChatScreen} />
      <Drawer.Screen name="UserList" component={UserList} />
      <Drawer.Screen name="AdminUsers" component={AdminUsers} />
      <Drawer.Screen name="ManageProducts" component={ManageProducts} />
      <Drawer.Screen name="UsersPage" component={UsersPage} />
      <Drawer.Screen name="RiderApproval" component={RiderApproval} />
      <Drawer.Screen
        name="RiderMerchantDetails"
        component={RiderMerchantDetails}
      />
    </Drawer.Navigator>
  );
}

/* ------------------- RIDER DRAWER ------------------- */
/* ------------------- RIDER DRAWER ------------------- */
function RiderDrawer({ currentUser }) {
  return (
    <Drawer.Navigator initialRouteName="RiderDashboard">
      <Drawer.Screen name="RiderDashboard">
        {(props) => <RiderDashboard {...props} currentUser={currentUser} />}
      </Drawer.Screen>
      <Drawer.Screen name="ChatRider">
        {(props) => <ChatRider {...props} currentUser={currentUser} />}
      </Drawer.Screen>
      <Drawer.Screen name="RiderEarnings">
        {(props) => <RiderEarnings {...props} currentUser={currentUser} />}
      </Drawer.Screen>
      <Drawer.Screen name="RiderOrders">
        {(props) => <RiderOrders {...props} currentUser={currentUser} />}
      </Drawer.Screen>
      <Drawer.Screen name="RiderProfile">
        {(props) => <RiderProfile {...props} currentUser={currentUser} />}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}



/* ------------------- MERCHANT DRAWER ------------------- */
function MerchantDrawer({ currentUser }) {
  return (
    <Drawer.Navigator initialRouteName="MerchantDashboard">
      <Drawer.Screen name="MerchantDashboard" component={MerchantDashboard} />
      <Drawer.Screen name="MerchantOrders" component={MerchantOrders} />
      <Drawer.Screen name="ChatMerchant" component={ChatMerchant} />
      <Drawer.Screen name="AddProducts" component={AddProducts} />
    </Drawer.Navigator>
  );
}

/* ------------------- MAIN APP NAVIGATOR ------------------- */
export default function AppNavigator() {
  const [userRole, setUserRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // called after successful login
  const handleLoginSuccess = (role, user) => {
    setUserRole(role);
    setCurrentUser(user);
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* ------------------- LOGIN ------------------- */}
        {!userRole ? (
          <Stack.Screen name="Login">
            {(props) => (
              <UserLoginScreen {...props} onLoginSuccess={handleLoginSuccess} />
            )}
          </Stack.Screen>
        ) : (
          <>
            {/* ------------------- ROLE-BASED DRAWERS ------------------- */}
            {userRole === "admin" && (
              <Stack.Screen name="Admin">
                {(props) => <AdminDrawer {...props} currentUser={currentUser} />}
              </Stack.Screen>
            )}
            {userRole === "rider" && (
              <Stack.Screen name="Rider">
                {(props) => <RiderDrawer {...props} currentUser={currentUser} />}
              </Stack.Screen>
            )}

            {userRole === "merchant" && (
              <Stack.Screen name="Merchant">
                {(props) => (
                  <MerchantDrawer {...props} currentUser={currentUser} />
                )}
              </Stack.Screen>
            )}
          </>
        )}

        {/* ------------------- DIRECT DASHBOARD ACCESS ------------------- */}
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="MerchantDashboard" component={MerchantDashboard} />
        <Stack.Screen name="RiderDashboard" component={RiderDashboard} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
