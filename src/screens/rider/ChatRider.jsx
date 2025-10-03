import React, { useState, useEffect } from "react";
import supabase from "../utils/supabase";

const ChatRider = ({ currentUser, onChatClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [adminUser, setAdminUser] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(true);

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

  // Send message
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
      <div className="rider-chat-container">
        <button onClick={() => setIsChatOpen(true)}>💬 Open Chat</button>
      </div>
    );
  }

  return (
    <div className="rider-chat-container chat-over-sidebar-fix">
      <div className="chats-box">
        <h2>Chat with Admin</h2>
        <button onClick={() => setIsChatOpen(false)}>❌ Close</button>
        <div className="messages">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message-bubble ${
                msg.sender_id === currentUser.id ? "rider" : "admin"
              }`}
            >
              <p>{msg.message}</p>
            </div>
          ))}
        </div>
        <div className="chat-input">
          <input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
};

export default ChatRider;
