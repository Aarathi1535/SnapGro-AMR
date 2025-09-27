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
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Make sure path matches your folder structure
import UserLoginScreen from '../screens/admin/UserLoginScreen.jsx';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={UserLoginScreen}
          options={{ headerShown: false }} // Hide top header
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


