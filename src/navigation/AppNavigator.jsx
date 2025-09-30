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
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import AdminDashboard from "../screens/admin/AdminDashboard";
import OrdersScreen from "../screens/admin/OrdersScreen";
import ChatScreen from "../screens/admin/ChatScreen";
import UserList from "../screens/admin/UserList";
import AdminUsers from "../screens/admin/AdminUsers";
import ManageProducts from "../screens/admin/ManageProducts";
import UsersPage from "../screens/admin/UsersPage";
import RiderApproval from "../screens/admin/RiderApproval";
import RiderMerchantDetails from "../screens/admin/RiderMerchantDetails";

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

function AdminDrawer() {
  return (
    <Drawer.Navigator initialRouteName="Dashboard">
      <Drawer.Screen name="Dashboard" component={AdminDashboard} />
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

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Drawer inside Stack */}
        <Stack.Screen name="AdminDrawer" component={AdminDrawer} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

