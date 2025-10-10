
// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   ScrollView,
//   FlatList,
//   Modal,
//   ActivityIndicator,
//   Dimensions,
//   Platform,
//   KeyboardAvoidingView,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// // import { supabase } from '../supabase'; // Add your Supabase import

// // Required Dependencies:
// // npm install @react-native-async-storage/async-storage
// // npm install react-native-vector-icons

// const { width, height } = Dimensions.get('window');

// const ChatMerchant = ({ currentUser, navigation }) => {
//   const [adminUser, setAdminUser] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [isOpen, setIsOpen] = useState(true);
//   const [loading, setLoading] = useState(true);
//   const [sending, setSending] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   const scrollViewRef = useRef(null);
//   const flatListRef = useRef(null);

//   // Fetch admin user
//   const fetchAdminUser = async () => {
//     try {
//       const { data, error } = await supabase
//         .from('platform_users')
//         .select('id, role, name')
//         .eq('role', 'admin')
//         .limit(1)
//         .single();

//       if (!error) {
//         setAdminUser(data);
//       } else {
//         console.error('Error fetching admin user:', error.message);
//         Alert.alert('Error', 'Failed to find admin user');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       Alert.alert('Error', 'Connection failed');
//     }
//   };

//   // Fetch messages between merchant and admin
//   const fetchMessages = async () => {
//     if (!currentUser || !adminUser) return;

//     try {
//       const { data, error } = await supabase
//         .from('chat_messages')
//         .select('*')
//         .or(
//           `and(sender_id.eq.${currentUser.id},receiver_id.eq.${adminUser.id}),and(sender_id.eq.${adminUser.id},receiver_id.eq.${currentUser.id})`
//         )
//         .order('created_at', { ascending: true });

//       if (!error) {
//         setMessages(data || []);
//         scrollToBottom();
//       } else {
//         console.error('Error fetching messages:', error.message);
//         Alert.alert('Error', 'Failed to load messages');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   // Send message
//   const sendMessage = async () => {
//     if (!newMessage.trim() || !adminUser || sending) return;

//     setSending(true);
//     try {
//       const { error } = await supabase.from('chat_messages').insert([
//         {
//           sender_id: currentUser.id,
//           receiver_id: adminUser.id,
//           sender_role: 'merchant',
//           receiver_role: 'admin',
//           message: newMessage.trim(),
//           location: currentUser.location || null,
//           is_read: false,
//         },
//       ]);

//       if (!error) {
//         setNewMessage('');
//         // Message will be added via real-time subscription
//       } else {
//         console.error('Error sending message:', error.message);
//         Alert.alert('Error', 'Failed to send message');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       Alert.alert('Error', 'Failed to send message');
//     } finally {
//       setSending(false);
//     }
//   };

//   // Scroll to bottom
//   const scrollToBottom = () => {
//     setTimeout(() => {
//       if (flatListRef.current && messages.length > 0) {
//         flatListRef.current.scrollToEnd({ animated: true });
//       }
//     }, 100);
//   };

//   // Format timestamp
//   const formatTimestamp = (dateString) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

//     if (messageDate.getTime() === today.getTime()) {
//       return date.toLocaleTimeString('en-US', {
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true,
//       });
//     } else {
//       return date.toLocaleDateString('en-US', {
//         month: 'short',
//         day: 'numeric',
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true,
//       });
//     }
//   };

//   // Real-time listener
//   useEffect(() => {
//     if (!adminUser || !currentUser) return;

//     const channel = supabase
//       .channel('chat-merchant-realtime')
//       .on(
//         'postgres_changes',
//         {
//           event: 'INSERT',
//           schema: 'public',
//           table: 'chat_messages',
//         },
//         (payload) => {
//           const msg = payload.new;
//           if (
//             (msg.sender_id === currentUser.id && msg.receiver_id === adminUser.id) ||
//             (msg.sender_id === adminUser.id && msg.receiver_id === currentUser.id)
//           ) {
//             setMessages((prev) => [...prev, msg]);
//             scrollToBottom();
//           }
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(channel);
//     };
//   }, [adminUser, currentUser]);

//   // Fetch admin and messages on load
//   useEffect(() => {
//     fetchAdminUser();
//   }, []);

//   useEffect(() => {
//     if (adminUser) {
//       fetchMessages();
//     }
//   }, [adminUser, currentUser]);

//   // Handle refresh
//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchMessages();
//   };

//   // Render message item
//   const renderMessage = ({ item, index }) => {
//     const isFromMerchant = item.sender_id === currentUser.id;
//     const showTimestamp = index === messages.length - 1 || 
//       (index < messages.length - 1 && 
//        new Date(messages[index + 1].created_at) - new Date(item.created_at) > 300000); // 5 minutes

//     return (
//       <View style={styles.messageContainer}>
//         <View style={[
//           styles.messageRow,
//           isFromMerchant ? styles.merchantMessage : styles.adminMessage
//         ]}>
//           <View style={[
//             styles.messageBubble,
//             isFromMerchant ? styles.merchantBubble : styles.adminBubble
//           ]}>
//             <Text style={[
//               styles.messageText,
//               isFromMerchant ? styles.merchantText : styles.adminText
//             ]}>
//               {item.message}
//             </Text>
//             {showTimestamp && (
//               <Text style={styles.timestamp}>
//                 {formatTimestamp(item.created_at)}
//               </Text>
//             )}
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // Render empty state
//   const renderEmptyState = () => (
//     <View style={styles.emptyContainer}>
//       <Icon name="chat-bubble-outline" size={64} color="#ccc" />
//       <Text style={styles.emptyText}>No messages yet</Text>
//       <Text style={styles.emptySubText}>Start a conversation with admin</Text>
//     </View>
//   );

//   // Floating chat button
//   const renderFloatingButton = () => (
//     <TouchableOpacity
//       style={styles.floatingButton}
//       onPress={() => {
//         setIsOpen(true);
//         fetchMessages();
//       }}
//       activeOpacity={0.8}
//     >
//       <Icon name="chat" size={24} color="white" />
//       <Text style={styles.floatingButtonText}>Open Chat</Text>
//     </TouchableOpacity>
//   );

//   // Error states
//   if (!currentUser) {
//     return (
//       <View style={styles.errorContainer}>
//         <Icon name="error" size={48} color="#dc3545" />
//         <Text style={styles.errorText}>No merchant user found</Text>
//       </View>
//     );
//   }

//   if (!adminUser && !loading) {
//     return (
//       <View style={styles.errorContainer}>
//         <Icon name="admin-panel-settings" size={48} color="#dc3545" />
//         <Text style={styles.errorText}>Admin not found</Text>
//         <TouchableOpacity 
//           style={styles.retryButton}
//           onPress={fetchAdminUser}
//         >
//           <Text style={styles.retryButtonText}>Retry</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   // Floating button when chat is closed
//   if (!isOpen) {
//     return renderFloatingButton();
//   }

//   // Main chat interface
//   return (
//     <Modal
//       visible={isOpen}
//       animationType="slide"
//       presentationStyle="pageSheet"
//       onRequestClose={() => setIsOpen(false)}
//     >
//       <KeyboardAvoidingView
//         style={styles.container}
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       >
//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity 
//             style={styles.closeButton}
//             onPress={() => setIsOpen(false)}
//           >
//             <Icon name="close" size={24} color="#333" />
//           </TouchableOpacity>

//           <View style={styles.headerContent}>
//             <Icon name="admin-panel-settings" size={24} color="#007bff" />
//             <Text style={styles.headerTitle}>Chat with Admin</Text>
//           </View>

//           <TouchableOpacity 
//             style={styles.refreshButton}
//             onPress={onRefresh}
//             disabled={refreshing}
//           >
//             <Icon 
//               name="refresh" 
//               size={24} 
//               color={refreshing ? "#ccc" : "#007bff"} 
//             />
//           </TouchableOpacity>
//         </View>

//         {/* Messages */}
//         <View style={styles.messagesContainer}>
//           {loading ? (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color="#007bff" />
//               <Text style={styles.loadingText}>Loading messages...</Text>
//             </View>
//           ) : (
//             <FlatList
//               ref={flatListRef}
//               data={messages}
//               renderItem={renderMessage}
//               keyExtractor={(item) => item.id.toString()}
//               style={styles.messagesList}
//               contentContainerStyle={messages.length === 0 ? styles.emptyListContainer : styles.messagesContent}
//               ListEmptyComponent={renderEmptyState}
//               onRefresh={onRefresh}
//               refreshing={refreshing}
//               showsVerticalScrollIndicator={false}
//               onContentSizeChange={scrollToBottom}
//             />
//           )}
//         </View>

//         {/* Input */}
//         <View style={styles.inputContainer}>
//           <TextInput
//             style={styles.textInput}
//             placeholder="Type your message..."
//             placeholderTextColor="#999"
//             value={newMessage}
//             onChangeText={setNewMessage}
//             multiline
//             maxLength={500}
//             editable={!sending}
//           />

//           <TouchableOpacity
//             style={[styles.sendButton, sending && styles.sendButtonDisabled]}
//             onPress={sendMessage}
//             disabled={!newMessage.trim() || sending}
//             activeOpacity={0.7}
//           >
//             {sending ? (
//               <ActivityIndicator size="small" color="white" />
//             ) : (
//               <Icon name="send" size={20} color="white" />
//             )}
//           </TouchableOpacity>
//         </View>

//         {/* Character count */}
//         {newMessage.length > 0 && (
//           <Text style={styles.characterCount}>
//             {newMessage.length}/500 characters
//           </Text>
//         )}
//       </KeyboardAvoidingView>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e9ecef',
//     marginTop: Platform.OS === 'ios' ? 44 : 0,
//   },
//   closeButton: {
//     padding: 8,
//   },
//   headerContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//     justifyContent: 'center',
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginLeft: 8,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   refreshButton: {
//     padding: 8,
//   },
//   messagesContainer: {
//     flex: 1,
//     backgroundColor: 'white',
//   },
//   messagesList: {
//     flex: 1,
//     paddingHorizontal: 16,
//   },
//   messagesContent: {
//     paddingVertical: 16,
//   },
//   emptyListContainer: {
//     flex: 1,
//     justifyContent: 'center',
//   },
//   messageContainer: {
//     marginVertical: 2,
//   },
//   messageRow: {
//     flexDirection: 'row',
//     marginVertical: 4,
//   },
//   merchantMessage: {
//     justifyContent: 'flex-end',
//   },
//   adminMessage: {
//     justifyContent: 'flex-start',
//   },
//   messageBubble: {
//     maxWidth: '75%',
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 16,
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 1,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   merchantBubble: {
//     backgroundColor: '#007bff',
//     borderTopRightRadius: 4,
//   },
//   adminBubble: {
//     backgroundColor: '#e9ecef',
//     borderTopLeftRadius: 4,
//   },
//   messageText: {
//     fontSize: 16,
//     lineHeight: 22,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   merchantText: {
//     color: 'white',
//   },
//   adminText: {
//     color: '#333',
//   },
//   timestamp: {
//     fontSize: 11,
//     marginTop: 4,
//     opacity: 0.7,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderTopWidth: 1,
//     borderTopColor: '#e9ecef',
//   },
//   textInput: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 20,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     fontSize: 16,
//     color: '#333',
//     backgroundColor: '#f8f9fa',
//     maxHeight: 100,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   sendButton: {
//     backgroundColor: '#007bff',
//     borderRadius: 20,
//     width: 44,
//     height: 44,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 8,
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   sendButtonDisabled: {
//     backgroundColor: '#ccc',
//     opacity: 0.6,
//   },
//   characterCount: {
//     fontSize: 12,
//     color: '#666',
//     textAlign: 'center',
//     paddingVertical: 4,
//     backgroundColor: 'white',
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 18,
//     color: '#666',
//     marginTop: 16,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   emptySubText: {
//     fontSize: 14,
//     color: '#999',
//     marginTop: 8,
//     textAlign: 'center',
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8f9fa',
//     paddingHorizontal: 40,
//   },
//   errorText: {
//     fontSize: 18,
//     color: '#dc3545',
//     marginTop: 16,
//     textAlign: 'center',
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   retryButton: {
//     backgroundColor: '#007bff',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     marginTop: 16,
//   },
//   retryButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 16,
//     color: '#666',
//     marginTop: 12,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
//   floatingButton: {
//     position: 'absolute',
//     bottom: 30,
//     right: 20,
//     backgroundColor: '#007bff',
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 25,
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 4,
//     },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 8,
//     zIndex: 1000,
//   },
//   floatingButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//     marginLeft: 8,
//     fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
//   },
// });

// // Responsive adjustments for smaller screens
// if (width < 400) {
//   Object.assign(styles.messageBubble, {
//     maxWidth: '85%',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//   });

//   Object.assign(styles.messageText, {
//     fontSize: 14,
//     lineHeight: 20,
//   });
// }

// export default ChatMerchant;


import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  FlatList,
  Modal,
  ActivityIndicator,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { supabase } from '../../supabase'; // Add your Supabase import

// Required Dependencies:
// npm install @react-native-async-storage/async-storage
// npm install react-native-vector-icons

const { width, height } = Dimensions.get('window');

const ChatMerchant = ({ currentUser, navigation }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const scrollViewRef = useRef(null);
  const flatListRef = useRef(null);

  // Fetch admin user
  const fetchAdminUser = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_users')
        .select('id, role, name')
        .eq('role', 'admin')
        .limit(1)
        .single();

      if (!error) {
        setAdminUser(data);
      } else {
        console.error('Error fetching admin user:', error.message);
        Alert.alert('Error', 'Failed to find admin user');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Connection failed');
    }
  };

  // Fetch messages between merchant and admin
  const fetchMessages = async () => {
    if (!currentUser || !adminUser) return;

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .or(
          `and(sender_id.eq.${currentUser.id},receiver_id.eq.${adminUser.id}),and(sender_id.eq.${adminUser.id},receiver_id.eq.${currentUser.id})`
        )
        .order('created_at', { ascending: true });

      if (!error) {
        setMessages(data || []);
        scrollToBottom();
      } else {
        console.error('Error fetching messages:', error.message);
        Alert.alert('Error', 'Failed to load messages');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !adminUser || sending) return;

    setSending(true);
    try {
      const { error } = await supabase.from('chat_messages').insert([
        {
          sender_id: currentUser.id,
          receiver_id: adminUser.id,
          sender_role: 'merchant',
          receiver_role: 'admin',
          message: newMessage.trim(),
          location: currentUser.location || null,
          is_read: false,
        },
      ]);

      if (!error) {
        setNewMessage('');
        // Message will be added via real-time subscription
      } else {
        console.error('Error sending message:', error.message);
        Alert.alert('Error', 'Failed to send message');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    setTimeout(() => {
      if (flatListRef.current && messages.length > 0) {
        flatListRef.current.scrollToEnd({ animated: true });
      }
    }, 100);
  };

  // Format timestamp
  const formatTimestamp = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (messageDate.getTime() === today.getTime()) {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    }
  };

  // Real-time listener
  useEffect(() => {
    if (!adminUser || !currentUser) return;

    const channel = supabase
      .channel('chat-merchant-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          const msg = payload.new;
          if (
            (msg.sender_id === currentUser.id && msg.receiver_id === adminUser.id) ||
            (msg.sender_id === adminUser.id && msg.receiver_id === currentUser.id)
          ) {
            setMessages((prev) => [...prev, msg]);
            scrollToBottom();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [adminUser, currentUser]);

  // Fetch admin and messages on load
  useEffect(() => {
    fetchAdminUser();
  }, []);

  useEffect(() => {
    if (adminUser) {
      fetchMessages();
    }
  }, [adminUser, currentUser]);

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchMessages();
  };

  // Render message item
  const renderMessage = ({ item, index }) => {
    const isFromMerchant = item.sender_id === currentUser.id;
    const showTimestamp = index === messages.length - 1 || 
      (index < messages.length - 1 && 
       new Date(messages[index + 1].created_at) - new Date(item.created_at) > 300000); // 5 minutes

    return (
      <View style={styles.messageContainer}>
        <View style={[
          styles.messageRow,
          isFromMerchant ? styles.merchantMessage : styles.adminMessage
        ]}>
          <View style={[
            styles.messageBubble,
            isFromMerchant ? styles.merchantBubble : styles.adminBubble
          ]}>
            <Text style={[
              styles.messageText,
              isFromMerchant ? styles.merchantText : styles.adminText
            ]}>
              {item.message}
            </Text>
            {showTimestamp && (
              <Text style={styles.timestamp}>
                {formatTimestamp(item.created_at)}
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="chat-bubble-outline" size={64} color="#ccc" />
      <Text style={styles.emptyText}>No messages yet</Text>
      <Text style={styles.emptySubText}>Start a conversation with admin</Text>
    </View>
  );

  // Floating chat button
  const renderFloatingButton = () => (
    <TouchableOpacity
      style={styles.floatingButton}
      onPress={() => {
        setIsOpen(true);
        fetchMessages();
      }}
      activeOpacity={0.8}
    >
      <Icon name="chat" size={24} color="white" />
      <Text style={styles.floatingButtonText}>Open Chat</Text>
    </TouchableOpacity>
  );

  // Error states
  if (!currentUser) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="error" size={48} color="#dc3545" />
        <Text style={styles.errorText}>No merchant user found</Text>
      </View>
    );
  }

  if (!adminUser && !loading) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="admin-panel-settings" size={48} color="#dc3545" />
        <Text style={styles.errorText}>Admin not found</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchAdminUser}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Floating button when chat is closed
  if (!isOpen) {
    return renderFloatingButton();
  }

  // Main chat interface
  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setIsOpen(false)}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setIsOpen(false)}
          >
            <Icon name="close" size={24} color="#333" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <Icon name="admin-panel-settings" size={24} color="#007bff" />
            <Text style={styles.headerTitle}>Chat with Admin</Text>
          </View>

          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Icon 
              name="refresh" 
              size={24} 
              color={refreshing ? "#ccc" : "#007bff"} 
            />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <View style={styles.messagesContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007bff" />
              <Text style={styles.loadingText}>Loading messages...</Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id.toString()}
              style={styles.messagesList}
              contentContainerStyle={messages.length === 0 ? styles.emptyListContainer : styles.messagesContent}
              ListEmptyComponent={renderEmptyState}
              onRefresh={onRefresh}
              refreshing={refreshing}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={scrollToBottom}
            />
          )}
        </View>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor="#999"
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={500}
            editable={!sending}
          />

          <TouchableOpacity
            style={[styles.sendButton, sending && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!newMessage.trim() || sending}
            activeOpacity={0.7}
          >
            {sending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Icon name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>

        {/* Character count */}
        {newMessage.length > 0 && (
          <Text style={styles.characterCount}>
            {newMessage.length}/500 characters
          </Text>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    marginTop: Platform.OS === 'ios' ? 44 : 0,
  },
  closeButton: {
    padding: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  refreshButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  messageContainer: {
    marginVertical: 2,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  merchantMessage: {
    justifyContent: 'flex-end',
  },
  adminMessage: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  merchantBubble: {
    backgroundColor: '#007bff',
    borderTopRightRadius: 4,
  },
  adminBubble: {
    backgroundColor: '#e9ecef',
    borderTopLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  merchantText: {
    color: 'white',
  },
  adminText: {
    color: '#333',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f8f9fa',
    maxHeight: 100,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  sendButton: {
    backgroundColor: '#007bff',
    borderRadius: 20,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 4,
    backgroundColor: 'white',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    color: '#dc3545',
    marginTop: 16,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  retryButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#007bff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  floatingButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

// Responsive adjustments for smaller screens
if (width < 400) {
  Object.assign(styles.messageBubble, {
    maxWidth: '85%',
    paddingHorizontal: 12,
    paddingVertical: 8,
  });

  Object.assign(styles.messageText, {
    fontSize: 14,
    lineHeight: 20,
  });
}

export default ChatMerchant;