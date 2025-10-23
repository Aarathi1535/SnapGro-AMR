import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const RiderSidebar = ({ name, setActivePage, onChatToggle }) => {
  const menuItems = [
    { key: "dashboard", icon: "🏠", label: "Dashboard" },
    { key: "riderprofile", icon: "👤", label: "Profile" },
    { key: "orders", icon: "📦", label: "Order Management" },
    { key: "earnings", icon: "💰", label: "Earnings" },
    { key: "chat", icon: "💬", label: "Chat with Admin", action: onChatToggle },
  ];

  return (
    <View style={styles.sidebar}>
      <View style={styles.header}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>Rider</Text>
      </View>

      {menuItems.map((item) => (
        <TouchableOpacity
          key={item.key}
          style={styles.menuItem}
          onPress={() => {
            if (item.action) item.action();
            else setActivePage(item.key);
          }}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    backgroundColor: "#f8f9fa",
    paddingVertical: 20,
    paddingHorizontal: 10,
    width: 220,
    borderRightWidth: 1,
    borderRightColor: "#ccc",
    flex: 1,
  },
  header: {
    marginBottom: 30,
    alignItems: "center",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  role: {
    fontSize: 14,
    color: "#555",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 5,
  },
  icon: {
    fontSize: 18,
    marginRight: 10,
  },
  label: {
    fontSize: 16,
  },
});

export default RiderSidebar;
