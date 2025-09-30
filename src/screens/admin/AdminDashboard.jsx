// // AdminDashboard.jsx (React Native)
//
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   FlatList,
// } from "react-native";
// import { supabase } from "../../supabase";
// import { useNavigation, useRoute } from "@react-navigation/native";
//
// const AdminDashboard = () => {
//   const navigation = useNavigation();
//   const route = useRoute();
//
//   const [desktopMenuOpen, setDesktopMenuOpen] = useState(false); // side menu
//   const [activeTab, setActiveTab] = useState("orders");
//   const [currentUser, setCurrentUser] = useState(null);
//   const [unreadCount, setUnreadCount] = useState(0);
//
//   useEffect(() => {
//     const fetchCurrentUser = async () => {
//       try {
//         const {
//           data: { user },
//         } = await supabase.auth.getUser();
//         if (user) {
//           const { data } = await supabase
//             .from("platform_users")
//             .select("*")
//             .eq("id", user.id)
//             .single();
//           setCurrentUser(data);
//           fetchUnreadCount(data.id);
//         }
//       } catch (error) {
//         console.error("Error fetching user:", error);
//       }
//     };
//
//     const fetchUnreadCount = async (userId) => {
//       try {
//         const { count } = await supabase
//           .from("admin_chat")
//           .select("*", { count: "exact" })
//           .eq("receiver_id", userId)
//           .eq("is_read", false);
//         setUnreadCount(count || 0);
//       } catch (error) {
//         console.error("Error fetching unread count:", error);
//       }
//     };
//
//     fetchCurrentUser();
//
//     const channel =
//       currentUser &&
//       supabase
//         .channel("admin_unread_count")
//         .on(
//           "postgres_changes",
//           {
//             event: "*",
//             schema: "public",
//             table: "admin_chat",
//             filter: `receiver_id.eq.${currentUser?.id}`,
//           },
//           () => fetchUnreadCount(currentUser?.id)
//         )
//         .subscribe();
//
//     return () => {
//       if (channel) supabase.removeChannel(channel);
//     };
//   }, [currentUser?.id]);
//
//   const handleTabChange = (tab) => {
//     setActiveTab(tab);
//     if (tab === "chat") {
//       setUnreadCount(0);
//       navigation.navigate("ChatScreen");
//     } else {
//       navigation.navigate("OrdersScreen");
//     }
//   };
//
//   const handleLogout = async () => {
//     try {
//       await supabase.auth.signOut();
//       navigation.replace("AdminLogin"); // back to login
//     } catch (error) {
//       console.error("Error logging out:", error.message);
//     }
//   };
//
//   const menuItems = [
//     { label: "Manage User Support Chats", route: "UserList" },
//     { label: "Manage All Registered Users", route: "AdminUsers" },
//     { label: "Manage Products", route: "ManageProducts" },
//     { label: "Create Users", route: "UsersPage" },
//     { label: "Rider Approval Panel", route: "RiderApproval" },
//     { label: "Rider Merchant Details", route: "RiderMerchantDetails" },
//     { label: "Internal Chat", route: "ChatScreen", isChat: true },
//     { label: "Logout", action: handleLogout },
//   ];
//
//   return (
//     <View style={styles.container}>
//       {/* Hamburger Button */}
//       <TouchableOpacity
//         style={styles.hamburger}
//         onPress={() => setDesktopMenuOpen(true)}
//       >
//         <Text style={styles.hamburgerText}>☰</Text>
//         {unreadCount > 0 && (
//           <Text style={styles.unreadBadge}>{unreadCount}</Text>
//         )}
//       </TouchableOpacity>
//
//       {/* Sidebar Modal */}
//       <Modal visible={desktopMenuOpen} animationType="slide" transparent>
//         <View style={styles.sidebar}>
//           <TouchableOpacity
//             style={styles.closeButton}
//             onPress={() => setDesktopMenuOpen(false)}
//           >
//             <Text style={styles.closeText}>✖</Text>
//           </TouchableOpacity>
//           <FlatList
//             data={menuItems}
//             keyExtractor={(item, index) => index.toString()}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={styles.menuItem}
//                 onPress={() => {
//                   setDesktopMenuOpen(false);
//                   if (item.action) {
//                     item.action();
//                   } else {
//                     if (item.isChat) {
//                       handleTabChange("chat");
//                     } else {
//                       navigation.navigate(item.route);
//                     }
//                   }
//                 }}
//               >
//                 <Text style={styles.menuText}>{item.label}</Text>
//                 {item.isChat && unreadCount > 0 && (
//                   <Text style={styles.unreadBadge}>{unreadCount}</Text>
//                 )}
//               </TouchableOpacity>
//             )}
//           />
//         </View>
//       </Modal>
//
//       {/* Dashboard Content */}
//       <Text style={styles.title}>Admin Dashboard</Text>
//
//       <View style={styles.tabs}>
//         <TouchableOpacity
//           style={[
//             styles.tabButton,
//             activeTab === "orders" && styles.activeTab,
//           ]}
//           onPress={() => handleTabChange("orders")}
//         >
//           <Text style={styles.tabText}>Order Management</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[
//             styles.tabButton,
//             activeTab === "chat" && styles.activeTab,
//           ]}
//           onPress={() => handleTabChange("chat")}
//         >
//           <Text style={styles.tabText}>
//             Internal Chat{" "}
//             {unreadCount > 0 && (
//               <Text style={styles.unreadBadgeInline}>{unreadCount}</Text>
//             )}
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };
//
// export default AdminDashboard;
//
// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 20, backgroundColor: "#fff" },
//   title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
//   hamburger: { flexDirection: "row", alignItems: "center" },
//   hamburgerText: { fontSize: 28, marginRight: 8 },
//   unreadBadge: {
//     backgroundColor: "red",
//     color: "white",
//     borderRadius: 10,
//     paddingHorizontal: 6,
//     fontSize: 12,
//   },
//   unreadBadgeInline: {
//     backgroundColor: "red",
//     color: "white",
//     borderRadius: 8,
//     paddingHorizontal: 5,
//     fontSize: 12,
//   },
//   sidebar: {
//     flex: 1,
//     backgroundColor: "#eee",
//     paddingTop: 50,
//     paddingHorizontal: 20,
//   },
//   closeButton: { alignSelf: "flex-end" },
//   closeText: { fontSize: 22, fontWeight: "bold" },
//   menuItem: {
//     paddingVertical: 15,
//     borderBottomWidth: 1,
//     borderColor: "#ccc",
//     flexDirection: "row",
//     justifyContent: "space-between",
//   },
//   menuText: { fontSize: 18 },
//   tabs: { flexDirection: "row", marginTop: 20 },
//   tabButton: {
//     flex: 1,
//     padding: 15,
//     backgroundColor: "#ddd",
//     marginHorizontal: 5,
//     borderRadius: 8,
//   },
//   activeTab: { backgroundColor: "#4CAF50" },
//   tabText: { color: "white", fontWeight: "bold", textAlign: "center" },
// });

// --------------------

import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { supabase } from "../../supabase";
import { useNavigation } from "@react-navigation/native";

const AdminDashboard = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState("orders");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const { count } = await supabase
          .from("admin_chat")
          .select("*", { count: "exact" })
          .eq("is_read", false);
        setUnreadCount(count || 0);
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "chat") {
      setUnreadCount(0);
      navigation.navigate("ChatScreen");
    } else {
      navigation.navigate("OrdersScreen");
    }
  };

  return (
    <View style={styles.container}>
      {/* Hamburger automatically provided by DrawerNavigator */}

      <Text style={styles.title}>Admin Dashboard</Text>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "orders" && styles.activeTab,
          ]}
          onPress={() => handleTabChange("orders")}
        >
          <Text style={styles.tabText}>Order Management</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "chat" && styles.activeTab,
          ]}
          onPress={() => handleTabChange("chat")}
        >
          <Text style={styles.tabText}>
            Internal Chat{" "}
            {unreadCount > 0 && (
              <Text style={styles.unreadBadgeInline}>{unreadCount}</Text>
            )}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default AdminDashboard;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  tabs: { flexDirection: "row", marginTop: 20 },
  tabButton: {
    flex: 1,
    padding: 15,
    backgroundColor: "#ddd",
    marginHorizontal: 5,
    borderRadius: 8,
  },
  activeTab: { backgroundColor: "#4CAF50" },
  tabText: { color: "white", fontWeight: "bold", textAlign: "center" },
  unreadBadgeInline: {
    backgroundColor: "red",
    color: "white",
    borderRadius: 8,
    paddingHorizontal: 5,
    fontSize: 12,
  },
});
