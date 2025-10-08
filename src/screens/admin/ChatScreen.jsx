// screens/ChatScreen.jsx
//06-10-2025
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { supabase } from "../../supabase";

const ChatScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { email: userEmail } = route.params; // ✅ passed from UserList
  const [chatMessages, setChatMessages] = useState([]);
  const [message, setMessage] = useState("");
  const flatListRef = useRef(null);

  useEffect(() => {
    fetchChatMessages();

    const subscription = supabase
      .channel("realtime_chat")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "support_chats" },
        (payload) => {
          if (payload.new.user_email === userEmail) {
            setChatMessages((prev) => [...prev, payload.new]);
            scrollToBottom();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [userEmail]);

  const fetchChatMessages = async () => {
    const { data, error } = await supabase
      .from("support_chats")
      .select("*")
      .eq("user_email", userEmail)
      .order("created_at", { ascending: true });

    if (!error) {
      setChatMessages(data);
      markMessagesAsRead();
      scrollToBottom();
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const { error } = await supabase.from("support_chats").insert([
      {
        user_email: userEmail,
        sender: "admin",
        message: message.trim(),
        is_read: false,
        created_at: new Date(),
      },
    ]);

    if (!error) {
      setChatMessages((prev) => [
        ...prev,
        { user_email: userEmail, sender: "admin", message },
      ]);
      setMessage("");
      scrollToBottom();
    }
  };

  const markMessagesAsRead = async () => {
    await supabase
      .from("support_chats")
      .update({ is_read: true })
      .eq("user_email", userEmail);
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.chatBubble,
        item.sender === "admin" ? styles.adminBubble : styles.userBubble,
      ]}
    >
      <Text style={styles.messageText}>{item.message}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{userEmail}</Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={chatMessages}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={scrollToBottom}
      />

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.inputField}
          placeholder="Type a message..."
          value={message}
          onChangeText={setMessage}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f8f9fa",
  },
  backText: {
    fontSize: 20,
    color: "#007bff",
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  messageList: {
    padding: 10,
    flexGrow: 1,
  },
  chatBubble: {
    padding: 10,
    marginVertical: 5,
    borderRadius: 10,
    maxWidth: "80%",
  },
  adminBubble: {
    backgroundColor: "#007bff",
    alignSelf: "flex-end",
  },
  userBubble: {
    backgroundColor: "#e5e5ea",
    alignSelf: "flex-start",
  },
  messageText: {
    color: "#000",
  },
  inputBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    alignItems: "center",
  },
  inputField: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
  },
  sendBtn: {
    backgroundColor: "#28a745",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  sendText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
