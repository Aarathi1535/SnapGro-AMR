// // RiderDashboard.jsx
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   Button,
//   StyleSheet,
//   ScrollView,
// } from "react-native";
// import { useRoute } from "@react-navigation/native";
// import { supabase } from "../../supabase";

// export default function RiderDashboard() {
//   const route = useRoute();
//   const currentUser = route.params?.currentUser;

//   const [activePage, setActivePage] = useState("dashboard");
//   const [isOnline, setIsOnline] = useState(false);

//   useEffect(() => {
//     if (currentUser) {
//       fetchAvailability();
//     }
//   }, [currentUser]);

//   const fetchAvailability = async () => {
//     try {
//       const { data, error } = await supabase
//         .from("platform_riders")
//         .select("*")
//         .eq("id", currentUser.id)
//         .single();

//       if (!error && data) {
//         if ("is_online" in data) {
//           setIsOnline(data.is_online);
//         } else if ("status" in data) {
//           setIsOnline(data.status === "online");
//         } else {
//           setIsOnline(false);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching availability:", err);
//       setIsOnline(false);
//     }
//   };

//   const toggleAvailability = async () => {
//     const newStatus = !isOnline;

//     try {
//       const { data: riderData, error: fetchError } = await supabase
//         .from("platform_riders")
//         .select("*")
//         .eq("id", currentUser.id)
//         .single();

//       if (fetchError) {
//         console.error("Error fetching rider data:", fetchError);
//         alert("Failed to update status.");
//         return;
//       }

//       let updateData = {};
//       if ("is_online" in riderData) {
//         updateData.is_online = newStatus;
//       } else if ("status" in riderData) {
//         updateData.status = newStatus ? "online" : "offline";
//       } else {
//         setIsOnline(newStatus);
//         alert(
//           `Status changed to ${newStatus ? "Online" : "Offline"}, but not saved in DB.`
//         );
//         return;
//       }

//       const { error: updateError } = await supabase
//         .from("platform_riders")
//         .update(updateData)
//         .eq("id", currentUser.id);

//       if (!updateError) {
//         setIsOnline(newStatus);
//       } else {
//         console.error("Update error:", updateError);
//         alert("Failed to update status.");
//       }
//     } catch (err) {
//       console.error("Error updating availability:", err);
//       alert("Failed to update status.");
//     }
//   };

//   if (!currentUser) {
//     return (
//       <View style={styles.center}>
//         <Text style={{ color: "red" }}>No rider user info found.</Text>
//       </View>
//     );
//   }

//   const renderContent = () => {
//     switch (activePage) {
//       case "dashboard":
//         return (
//           <View style={styles.dashboard}>
//             <Text style={styles.title}>Welcome, {currentUser.name}!</Text>
//             <Text>Email: {currentUser.email}</Text>
//             <Text>Location: {currentUser.location}</Text>
//             <Text style={{ color: isOnline ? "green" : "red" }}>
//               Status: {isOnline ? "Online" : "Offline"}
//             </Text>
//             <Button
//               title={isOnline ? "Go Offline" : "Go Online"}
//               onPress={toggleAvailability}
//             />
//           </View>
//         );

//       case "profile":
//         return <Text>Profile Page</Text>; // Replace with RiderProfile component

//       case "orders":
//         return <Text>Orders Page</Text>; // Replace with RiderOrders component

//       case "earnings":
//         return <Text>Earnings Page</Text>; // Replace with RiderEarnings component

//       case "chat":
//         return <Text>Chat Page</Text>; // Replace with ChatRider component

//       default:
//         return null;
//     }
//   };

//   return (
//     <View style={styles.container}>
//       {/* Sidebar */}
//       <View style={styles.sidebar}>
//         <Text style={styles.sidebarTitle}>Rider</Text>

//         <ScrollView>
//           {["dashboard", "profile", "orders", "earnings", "chat"].map(
//             (page) => (
//               <TouchableOpacity
//                 key={page}
//                 onPress={() => setActivePage(page)}
//                 style={[
//                   styles.sidebarItem,
//                   activePage === page && styles.activeSidebarItem,
//                 ]}
//               >
//                 <Text
//                   style={{
//                     fontWeight: activePage === page ? "bold" : "normal",
//                   }}
//                 >
//                   {page.charAt(0).toUpperCase() + page.slice(1)}
//                 </Text>
//               </TouchableOpacity>
//             )
//           )}
//         </ScrollView>
//       </View>

//       {/* Main Content */}
//       <View style={styles.mainContent}>{renderContent()}</View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, flexDirection: "row", backgroundColor: "#d8e9fe" },
//   sidebar: {
//     width: 150,
//     backgroundColor: "#fff",
//     padding: 10,
//     borderRightWidth: 1,
//     borderColor: "#ccc",
//   },
//   sidebarTitle: {
//     fontWeight: "bold",
//     fontSize: 18,
//     marginBottom: 20,
//   },
//   sidebarItem: {
//     paddingVertical: 10,
//     paddingHorizontal: 5,
//   },
//   activeSidebarItem: {
//     backgroundColor: "#e0f7ff",
//   },
//   mainContent: { flex: 1, padding: 20 },
//   dashboard: { flex: 1 },
//   title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
// });


// import React, { useState, useEffect } from "react";
// import { View, Text, Button, StyleSheet, ScrollView } from "react-native";
// import { supabase } from "../../supabase";

// export default function RiderDashboard({ currentUser }) {
//   const [activePage, setActivePage] = useState("dashboard");
//   const [isOnline, setIsOnline] = useState(false);

//   const fetchAvailability = React.useCallback(async () => {
//     try {
//       const { data, error } = await supabase
//         .from("platform_riders")
//         .select("*")
//         .eq("id", currentUser.id)
//         .single();

//       if (!error && data) {
//         setIsOnline(data.is_online || false);
//       }
//     } catch (err) {
//       console.error("Error fetching availability:", err);
//     }
//   }, [currentUser]);

//   useEffect(() => {
//     if (currentUser) {
//       fetchAvailability();
//     }
//   }, [currentUser, fetchAvailability]);

//   const toggleAvailability = async () => {
//     const newStatus = !isOnline;
//     try {
//       const { error } = await supabase
//         .from("platform_riders")
//         .update({ is_online: newStatus })
//         .eq("id", currentUser.id);

//       if (!error) {
//         setIsOnline(newStatus);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   if (!currentUser) {
//     return (
//       <View style={styles.center}>
//         <Text style={{ color: "red" }}>No rider user info found.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.title}>Welcome, {currentUser.username || currentUser.name}</Text>
//         <Text>Status: {isOnline ? "Online" : "Offline"}</Text>
//         <Button title={isOnline ? "Go Offline" : "Go Online"} onPress={toggleAvailability} />
//       </View>
//       <ScrollView>
//         <Text style={{ margin: 10 }}>Rider Dashboard Content Here...</Text>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   header: { padding: 20, backgroundColor: "#f5f5f5" },
//   title: { fontSize: 20, fontWeight: "bold" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
// });

//new version
import React, { useState, useEffect } from "react";
import { View, Text, Button, StyleSheet, ScrollView } from "react-native";
import { supabase } from "../../supabase";

export default function RiderDashboard({ currentUser }) {
  const [activePage, setActivePage] = useState("dashboard");
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);

  // Debug logging to check what we're receiving
  console.log("RiderDashboard - currentUser:", currentUser);
  console.log("RiderDashboard - currentUser.id:", currentUser?.id);
  console.log("RiderDashboard - currentUser.unique_id:", currentUser?.unique_id);

  const fetchAvailability = React.useCallback(async () => {
    if (!currentUser?.id && !currentUser?.unique_id) {
      console.error("No currentUser ID available");
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      console.log("Fetching availability for user:", currentUser);
      
      // Try with both id and unique_id fields since your database might use unique_id
      const { data, error } = await supabase
        .from("platform_riders")
        .select("*")
        .eq("id", currentUser.id || currentUser.unique_id)
        .single();

      console.log("Supabase response - data:", data);
      console.log("Supabase response - error:", error);

      if (!error && data) {
        setIsOnline(data.is_online || false);
      } else if (error) {
        console.error("Database error:", error);
        // If the record doesn't exist, create it
        if (error.code === 'PGRST116') {
          await createRiderRecord();
        }
      }
    } catch (err) {
      console.error("Error fetching availability:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const createRiderRecord = async () => {
    try {
      const { data, error } = await supabase
        .from("platform_riders")
        .insert([
          {
            id: currentUser.id || currentUser.unique_id,
            unique_id: currentUser.unique_id,
            username: currentUser.username,
            email: currentUser.email,
            phone: currentUser.phone,
            is_online: false,
          }
        ])
        .select()
        .single();

      if (!error && data) {
        setIsOnline(false);
        console.log("Created new rider record:", data);
      }
    } catch (err) {
      console.error("Error creating rider record:", err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchAvailability();
    }
  }, [currentUser, fetchAvailability]);

  const toggleAvailability = async () => {
    if (!currentUser?.id && !currentUser?.unique_id) {
      console.error("No user ID for availability toggle");
      return;
    }

    const newStatus = !isOnline;
    try {
      const { error } = await supabase
        .from("platform_riders")
        .update({ is_online: newStatus })
        .eq("id", currentUser.id || currentUser.unique_id);

      if (!error) {
        setIsOnline(newStatus);
        console.log("Availability updated to:", newStatus);
      } else {
        console.error("Error updating availability:", error);
      }
    } catch (err) {
      console.error("Error in toggleAvailability:", err);
    }
  };

  if (!currentUser) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>No rider user info found.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading rider data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {currentUser.username || currentUser.name}</Text>
        <Text>Status: {isOnline ? "Online" : "Offline"}</Text>
        <Text style={{ fontSize: 12, color: '#666' }}>
          User ID: {currentUser.id || currentUser.unique_id}
        </Text>
        <Button 
          title={isOnline ? "Go Offline" : "Go Online"} 
          onPress={toggleAvailability} 
        />
      </View>
      <ScrollView>
        <Text style={{ margin: 10 }}>Rider Dashboard Content Here...</Text>
        <Text style={{ margin: 10, fontSize: 12, color: '#666' }}>
          Location: {currentUser.location}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, backgroundColor: "#f5f5f5" },
  title: { fontSize: 20, fontWeight: "bold" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
