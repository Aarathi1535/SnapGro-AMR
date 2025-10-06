// screens/UserList.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { supabase } from "../../supabase";

const UserList = () => {
  const navigation = useNavigation();
  const [userChats, setUserChats] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState({});

  useEffect(() => {
    fetchUserChats();

    const subscription = supabase
      .channel("realtime_chat")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "support_chats" },
        (payload) => {
          if (payload.new.sender === "user") {
            setUnreadMessages((prev) => ({
              ...prev,
              [payload.new.user_email]: true,
            }));
            fetchUserChats();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchUserChats = async () => {
    const { data, error } = await supabase
      .from("support_chats")
      .select("user_email, message, created_at, is_read")
      .eq("sender", "user")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    const latestMessages = {};
    const newUnread = {};

    data.forEach((chat) => {
      if (!latestMessages[chat.user_email]) {
        latestMessages[chat.user_email] = chat;
        if (!chat.is_read) newUnread[chat.user_email] = true;
      }
    });

    setUnreadMessages(newUnread);
    setUserChats(Object.values(latestMessages));
  };

  const handleChatClick = (email) => {
    setUnreadMessages((prev) => ({ ...prev, [email]: false }));
    navigation.navigate("ChatScreen", {  email: email}); // ✅ Pass email to Chat screen
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.userCard,
        unreadMessages[item.user_email] && styles.unreadCard,
      ]}
      onPress={() => handleChatClick(item.user_email)}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.user_email.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.userDetails}>
        <View style={styles.userHeader}>
          <Text style={styles.userEmail}>{item.user_email}</Text>
          <Text style={styles.time}>
            {new Date(item.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <Text style={styles.messagePreview}>
          {item.message.length > 50
            ? `${item.message.substring(0, 50)}...`
            : item.message}
        </Text>
        {unreadMessages[item.user_email] && (
          <View style={styles.unreadIndicator} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer Support Inbox</Text>
        <Text style={styles.unreadCount}>
          {Object.values(unreadMessages).filter(Boolean).length} unread
        </Text>
      </View>

      {/* Chat List */}
      {userChats.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No active conversations</Text>
        </View>
      ) : (
        <FlatList
          data={userChats}
          keyExtractor={(item) => item.user_email}
          renderItem={renderItem}
        />
      )}
    </View>
  );
};

export default UserList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f8f9fa",
  },
  backText: {
    fontSize: 20,
    color: "#007bff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  unreadCount: {
    fontSize: 14,
    color: "#555",
  },
  userCard: {
    flexDirection: "row",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  unreadCard: {
    backgroundColor: "#e6f0ff",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007bff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  userDetails: {
    flex: 1,
  },
  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  userEmail: {
    fontSize: 16,
    fontWeight: "bold",
  },
  time: {
    fontSize: 12,
    color: "#666",
  },
  messagePreview: {
    color: "#555",
    marginTop: 5,
  },
  unreadIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "red",
    alignSelf: "flex-end",
    marginTop: 5,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
  },
});
