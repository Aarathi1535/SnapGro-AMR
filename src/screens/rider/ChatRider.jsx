import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { supabase } from "../../supabase";

export default function ChatRider({ currentUser, onChatClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [adminUser, setAdminUser] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(true);

  const flatListRef = useRef();

  // Fetch admin user
  useEffect(() => {
    const fetchAdmin = async () => {
      const { data, error } = await supabase
        .from("platform_users")
        .select("*")
        .eq("role", "admin")
        .single();

      if (error) console.error("Error fetching admin:", error);
      else setAdminUser(data);
    };

    fetchAdmin();
  }, []);

  // Fetch chat messages
  useEffect(() => {
    if (!currentUser || !adminUser) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .or(
          `and(sender_id.eq.${currentUser.id},receiver_id.eq.${adminUser.id}),
           and(sender_id.eq.${adminUser.id},receiver_id.eq.${currentUser.id})`
        )
        .order("created_at", { ascending: true });

      if (error) console.error("Error fetching messages:", error);
      else setMessages(data || []);
    };

    fetchMessages();
  }, [currentUser, adminUser]);

  // Realtime subscription
  useEffect(() => {
    if (!currentUser || !adminUser) return;

    const channel = supabase
      .channel("chat-rider-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
        },
        (payload) => {
          const newMsg = payload.new;
          if (
            (newMsg.sender_id === currentUser.id &&
              newMsg.receiver_id === adminUser.id) ||
            (newMsg.sender_id === adminUser.id &&
              newMsg.receiver_id === currentUser.id)
          ) {
            setMessages((prev) => [...prev, newMsg]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, adminUser]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !adminUser) return;

    const { error } = await supabase.from("chat_messages").insert([
      {
        sender_id: currentUser.id,
        receiver_id: adminUser.id,
        message: newMessage,
      },
    ]);

    if (error) console.error("Error sending message:", error);
    else setNewMessage("");
  };

  if (!isChatOpen) {
    return (
      <View style={styles.closedChat}>
        <TouchableOpacity onPress={() => setIsChatOpen(true)}>
          <Text style={styles.openChatButton}>💬 Open Chat</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={styles.chatHeader}>
        <Text style={styles.chatTitle}>Chat with Admin</Text>
        <TouchableOpacity onPress={() => setIsChatOpen(false)}>
          <Text style={styles.closeButton}>❌ Close</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, index) => index.toString()}
        style={styles.messages}
        onContentSizeChange={() =>
          flatListRef.current.scrollToEnd({ animated: true })
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageBubble,
              item.sender_id === currentUser.id
                ? styles.riderMessage
                : styles.adminMessage,
            ]}
          >
            <Text style={styles.messageText}>{item.message}</Text>
          </View>
        )}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={newMessage}
          onChangeText={setNewMessage}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  closedChat: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  openChatButton: {
    backgroundColor: "#4cc9f0",
    color: "white",
    padding: 10,
    borderRadius: 5,
    fontWeight: "bold",
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "#4cc9f0",
  },
  chatTitle: { fontSize: 18, color: "white", fontWeight: "bold" },
  closeButton: { color: "white", fontWeight: "bold" },
  messages: { flex: 1, padding: 10 },
  messageBubble: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
    maxWidth: "80%",
  },
  riderMessage: { backgroundColor: "#d8e9fe", alignSelf: "flex-end" },
  adminMessage: { backgroundColor: "#e5e5e5", alignSelf: "flex-start" },
  messageText: { fontSize: 16 },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 40,
    backgroundColor: "white",
  },
  sendButton: {
    justifyContent: "center",
    paddingHorizontal: 15,
    backgroundColor: "#4cc9f0",
    borderRadius: 25,
    marginLeft: 5,
  },
  sendButtonText: { color: "white", fontWeight: "bold" },
});
