import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Import your Supabase client
// import { supabase } from '../supabase';

const { width, height } = Dimensions.get('window');
const adminId = 'c730264a-5d9d-4e12-a63a-887392a84e6c'; // Replace with real admin UUID

const ChatAdmin = ({ navigation }) => {
  // State management
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [unreadCounts, setUnreadCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [isSmallScreen] = useState(width < 768);
  
  // Refs
  const chatBoxRef = useRef(null);

  // Fetch merchants and riders from their respective tables
  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      /* Uncomment when integrating with Supabase
      const [
        { data: merchants, error: merchantError },
        { data: riders, error: riderError }
      ] = await Promise.all([
        supabase.from('platform_merchants').select('id, name, role, uniqueid'),
        supabase.from('platform_riders').select('id, name, role, uniqueid')
      ]);

      if (merchantError || riderError) {
        console.error('Error fetching users:', merchantError, riderError);
        return;
      }

      const allUsers = [...merchants, ...riders];
      setUsers(allUsers);
      */
      
      // Mock data for testing
      const mockUsers = [
        { id: 1, name: 'John Merchant', role: 'merchant', uniqueid: 'mer_123' },
        { id: 2, name: 'Jane Rider', role: 'rider', uniqueid: 'rid_456' },
        { id: 3, name: 'Bob Store', role: 'merchant', uniqueid: 'mer_789' },
        { id: 4, name: 'Alice Delivery', role: 'rider', uniqueid: 'rid_101' },
      ];
      setUsers(mockUsers);
      
      // Initialize unread counts
      const initialUnread = {};
      mockUsers.forEach(user => {
        initialUnread[user.id] = Math.floor(Math.random() * 5); // Random unread count for demo
      });
      setUnreadCounts(initialUnread);
      
    } catch (error) {
      console.error('Unexpected error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages between admin and selected user
  const fetchChatMessages = async (user) => {
    if (!selectedUser) return;

    try {
      /* Uncomment when integrating with Supabase
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .or(`and(sender_id.eq.${adminId},receiver_id.eq.${user.id}),and(sender_id.eq.${user.id},receiver_id.eq.${adminId})`)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
      } else {
        setChatMessages(data);
        markMessagesAsRead(user.id);
        scrollToBottom();
      }
      */
      
      // Mock messages for testing
      const mockMessages = [
        {
          id: 1,
          sender_id: user.id,
          receiver_id: adminId,
          message: `Hello admin, I need help with my ${user.role} account`,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          is_read: true
        },
        {
          id: 2,
          sender_id: adminId,
          receiver_id: user.id,
          message: 'Hello! How can I assist you today?',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          is_read: true
        },
        {
          id: 3,
          sender_id: user.id,
          receiver_id: adminId,
          message: 'I have an issue with order processing',
          created_at: new Date(Date.now() - 1800000).toISOString(),
          is_read: false
        }
      ];
      
      setChatMessages(mockMessages);
      markMessagesAsRead(user.id);
      scrollToBottom();
      
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  // Mark all unread messages from selected user as read
  const markMessagesAsRead = async (userId) => {
    /* Uncomment when integrating with Supabase
    await supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('sender_id', userId)
      .eq('receiver_id', adminId);
    */
    
    setUnreadCounts(prev => ({
      ...prev,
      [userId]: 0
    }));
  };

  // Send new message
  const sendMessage = async () => {
    if (!message.trim() || !selectedUser) return;

    const newMsg = {
      sender_id: adminId,
      receiver_id: selectedUser.id,
      sender_role: 'admin',
      receiver_role: selectedUser.role,
      message: message.trim(),
      is_read: false,
      created_at: new Date().toISOString(),
    };

    try {
      /* Uncomment when integrating with Supabase
      const { data, error } = await supabase
        .from('chat_messages')
        .insert(newMsg)
        .select()
        .single();

      if (!error && data) {
        setChatMessages(prev => [...prev, data]);
        setMessage('');
        moveSenderToTop(selectedUser.id);
        scrollToBottom();
      } else {
        console.error('Error sending message:', error);
      }
      */
      
      // Mock message sending
      const messageWithId = { ...newMsg, id: Date.now() };
      setChatMessages(prev => [...prev, messageWithId]);
      setMessage('');
      moveSenderToTop(selectedUser.id);
      scrollToBottom();
      
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Move sender to top of list
  const moveSenderToTop = (senderId) => {
    setUsers(prev => {
      const idx = prev.findIndex(u => u.id === senderId);
      if (idx <= 0) return prev; // Already at top or not found
      
      const user = prev[idx];
      const filtered = prev.filter(u => u.id !== senderId);
      return [user, ...filtered];
    });
  };

  // Real-time message listener (simulated)
  useEffect(() => {
    fetchUsers();
    
    // Simulate real-time updates
    const interval = setInterval(() => {
      if (Math.random() < 0.3) { // 30% chance of receiving a message
        const randomUser = users[Math.floor(Math.random() * users.length)];
        if (randomUser && randomUser.id !== selectedUser?.id) {
          setUnreadCounts(prev => ({
            ...prev,
            [randomUser.id]: (prev[randomUser.id] || 0) + 1
          }));
          moveSenderToTop(randomUser.id);
        }
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchChatMessages(selectedUser);
    }
  }, [selectedUser]);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatBoxRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const selectUser = (user) => {
    setSelectedUser(user);
    markMessagesAsRead(user.id);
  };

  const goBackToUserList = () => {
    setSelectedUser(null);
    setChatMessages([]);
  };

  // Render user item
  const renderUserItem = ({ item: user }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        selectedUser?.id === user.id && styles.userItemSelected,
        unreadCounts[user.id] > 0 && styles.userItemUnread
      ]}
      onPress={() => selectUser(user)}
    >
      <View style={styles.userAvatar}>
        <Ionicons 
          name={user.role === 'merchant' ? 'storefront' : 'bicycle'} 
          size={24} 
          color="#007bff" 
        />
      </View>
      
      <View style={styles.userInfo}>
        <Text style={[
          styles.userName,
          selectedUser?.id === user.id && styles.userNameSelected
        ]}>
          {user.name}
        </Text>
        
        <Text style={[
          styles.userRole,
          { color: user.role === 'merchant' ? '#28a745' : '#007bff' }
        ]}>
          {user.role === 'merchant' ? 'Merchant' : 'Rider'}
        </Text>
      </View>
      
      {unreadCounts[user.id] > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadCount}>
            {unreadCounts[user.id] > 99 ? '99+' : unreadCounts[user.id]}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  // Render message item
  const renderMessageItem = ({ item: msg, index }) => {
    const isAdminMsg = msg.sender_id === adminId;
    
    return (
      <View style={[
        styles.chatMessage,
        isAdminMsg ? styles.adminMsg : styles.userMsg
      ]}>
        <Text style={[
          styles.messageText,
          isAdminMsg ? styles.adminMsgText : styles.userMsgText
        ]}>
          {msg.message}
        </Text>
        
        <Text style={[
          styles.timestamp,
          isAdminMsg ? styles.adminTimestamp : styles.userTimestamp
        ]}>
          {new Date(msg.created_at).toLocaleString()}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading chats...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9f9" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Admin Chat</Text>
        
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
      >
        {/* Mobile Layout */}
        {isSmallScreen ? (
          <>
            {/* User List (Mobile) */}
            {!selectedUser ? (
              <View style={styles.userListContainer}>
                <Text style={styles.sectionTitle}>Users</Text>
                
                {users.length === 0 ? (
                  <View style={styles.noUsersContainer}>
                    <Text style={styles.noUsersText}>No users found</Text>
                  </View>
                ) : (
                  <FlatList
                    data={users}
                    renderItem={renderUserItem}
                    keyExtractor={(item) => item.id.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.userList}
                  />
                )}
              </View>
            ) : (
              /* Chat Section (Mobile) */
              <View style={styles.chatSectionMobile}>
                {/* Chat Header */}
                <View style={styles.chatHeader}>
                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={goBackToUserList}
                  >
                    <Ionicons name="arrow-back" size={20} color="#007bff" />
                  </TouchableOpacity>
                  
                  <Text style={styles.chatTitle}>
                    Chat with {selectedUser.name}
                  </Text>
                  
                  <Text style={[
                    styles.roleTag,
                    { color: selectedUser.role === 'merchant' ? '#28a745' : '#007bff' }
                  ]}>
                    {selectedUser.role === 'merchant' ? 'Merchant' : 'Rider'}
                  </Text>
                </View>

                {/* Messages */}
                <View style={styles.messagesContainer}>
                  {chatMessages.length === 0 ? (
                    <View style={styles.noMessagesContainer}>
                      <Text style={styles.noMessagesText}>No messages yet</Text>
                    </View>
                  ) : (
                    <FlatList
                      ref={chatBoxRef}
                      data={chatMessages}
                      renderItem={renderMessageItem}
                      keyExtractor={(item) => item.id.toString()}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={styles.messagesList}
                    />
                  )}
                </View>

                {/* Message Input */}
                <View style={styles.messageInput}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Type a message..."
                    value={message}
                    onChangeText={setMessage}
                    onSubmitEditing={sendMessage}
                    multiline
                    maxLength={500}
                  />
                  
                  <TouchableOpacity
                    style={[
                      styles.sendButton,
                      !message.trim() && styles.sendButtonDisabled
                    ]}
                    onPress={sendMessage}
                    disabled={!message.trim()}
                  >
                    <Ionicons name="send" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        ) : (
          /* Desktop/Tablet Layout */
          <View style={styles.desktopLayout}>
            {/* User List (Desktop) */}
            <View style={styles.userListDesktop}>
              <Text style={styles.sectionTitle}>Users</Text>
              
              {users.length === 0 ? (
                <View style={styles.noUsersContainer}>
                  <Text style={styles.noUsersText}>No users found</Text>
                </View>
              ) : (
                <FlatList
                  data={users}
                  renderItem={renderUserItem}
                  keyExtractor={(item) => item.id.toString()}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.userList}
                />
              )}
            </View>

            {/* Chat Section (Desktop) */}
            <View style={styles.chatSectionDesktop}>
              {selectedUser ? (
                <>
                  {/* Chat Header */}
                  <View style={styles.chatHeaderDesktop}>
                    <Text style={styles.chatTitle}>
                      Chat with {selectedUser.name}
                    </Text>
                    
                    <Text style={[
                      styles.roleTag,
                      { color: selectedUser.role === 'merchant' ? '#28a745' : '#007bff' }
                    ]}>
                      {selectedUser.role === 'merchant' ? 'Merchant' : 'Rider'}
                    </Text>
                  </View>

                  {/* Messages */}
                  <View style={styles.messagesContainer}>
                    {chatMessages.length === 0 ? (
                      <View style={styles.noMessagesContainer}>
                        <Text style={styles.noMessagesText}>No messages yet</Text>
                      </View>
                    ) : (
                      <FlatList
                        ref={chatBoxRef}
                        data={chatMessages}
                        renderItem={renderMessageItem}
                        keyExtractor={(item) => item.id.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.messagesList}
                      />
                    )}
                  </View>

                  {/* Message Input */}
                  <View style={styles.messageInput}>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Type a message..."
                      value={message}
                      onChangeText={setMessage}
                      onSubmitEditing={sendMessage}
                      multiline
                      maxLength={500}
                    />
                    
                    <TouchableOpacity
                      style={[
                        styles.sendButton,
                        !message.trim() && styles.sendButtonDisabled
                      ]}
                      onPress={sendMessage}
                      disabled={!message.trim()}
                    >
                      <Ionicons name="send" size={20} color="white" />
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.noUserSelectedContainer}>
                  <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
                  <Text style={styles.noUserSelectedText}>
                    Select a user to start chatting
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backBtn: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  placeholder: {
    width: 34, // Same width as back button for centering
  },
  chatContainer: {
    flex: 1,
  },
  
  // Mobile Styles
  userListContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  userList: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    marginVertical: 5,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  userItemSelected: {
    backgroundColor: '#e6f7ff',
    borderColor: '#007bff',
  },
  userItemUnread: {
    backgroundColor: '#fff5f5',
    borderColor: '#ff4757',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  userNameSelected: {
    color: '#007bff',
  },
  userRole: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  unreadBadge: {
    backgroundColor: '#ff4757',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  unreadCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  // Chat Section Mobile
  chatSectionMobile: {
    flex: 1,
    backgroundColor: '#fff',
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  chatTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  roleTag: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 10,
  },
  
  // Desktop/Tablet Styles
  desktopLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  userListDesktop: {
    width: width * 0.3,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  chatSectionDesktop: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  chatHeaderDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  
  // Messages
  messagesContainer: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  messagesList: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  chatMessage: {
    maxWidth: '75%',
    marginVertical: 5,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },
  adminMsg: {
    alignSelf: 'flex-end',
    backgroundColor: '#007bff',
    borderBottomRightRadius: 4,
  },
  userMsg: {
    alignSelf: 'flex-start',
    backgroundColor: '#e5e5ea',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  adminMsgText: {
    color: '#fff',
  },
  userMsgText: {
    color: '#000',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 5,
  },
  adminTimestamp: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'right',
  },
  userTimestamp: {
    color: '#888',
  },
  
  // Input
  messageInput: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#007bff',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  
  // Empty States
  noUsersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  noUsersText: {
    fontSize: 16,
    color: '#666',
  },
  noMessagesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMessagesText: {
    fontSize: 16,
    color: '#666',
  },
  noUserSelectedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUserSelectedText: {
    fontSize: 18,
    color: '#888',
    marginTop: 15,
    textAlign: 'center',
  },
});

export default ChatAdmin;
