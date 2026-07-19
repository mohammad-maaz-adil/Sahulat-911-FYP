import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CommunicationScreen = () => {
    const { colors, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { socket } = useSocket();

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const flatListRef = useRef(null);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                // Fetch chat history for the current fleet personnel (user.id represents unitId)
                const res = await api.get(`/comms/${user.id}`);
                if (res.data && res.data.data) {
                    setMessages(res.data.data);
                }
            } catch (err) {
                console.error("Failed to load comms history:", err);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();
    }, [user.id]);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg) => {
            if (msg.unitId === user.id) {
                setMessages(prev => {
                    if (!prev.find(m => m.id === msg.id)) {
                        return [...prev, msg];
                    }
                    return prev;
                });
            }
        };

        socket.on('message', handleNewMessage);
        return () => {
            socket.off('message', handleNewMessage);
        };
    }, [socket, user.id]);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const textToSend = inputText.trim();
        setInputText('');

        try {
            const newMsg = await api.post('/comms/send', {
                unitId: user.id,
                sender: 'UNIT',
                text: textToSend,
                timestamp: new Date().toISOString(),
                type: 'TEXT'
            });

            if (newMsg.data && newMsg.data.data) {
                setMessages(prev => {
                    if (!prev.find(m => m.id === newMsg.data.data.id)) {
                        return [...prev, newMsg.data.data];
                    }
                    return prev;
                });
            }
        } catch (err) {
            console.error("Failed to send message:", err);
        }
    };

    const renderMessage = ({ item }) => {
        const isMe = item.sender === 'UNIT';
        const formattedTime = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        
        return (
            <View style={[styles.messageBubble, isMe ? styles.messageMe : styles.messageDispatch]}>
                <Text style={styles.senderName}>{isMe ? user.id : 'DISPATCH'}</Text>
                <Text style={[styles.messageText, { color: isMe ? '#FFF' : (isDark ? '#FFF' : '#1C1C1E') }]}>{item.text}</Text>
                <Text style={styles.timestamp}>{formattedTime}</Text>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: '#101010', justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#FF3B30" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView 
            style={[styles.container, { backgroundColor: '#101010', paddingTop: insets.top }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Fleet Communications</Text>
                <Text style={styles.headerSubtitle}>SECURE CHANNEL • {user.id}</Text>
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.id || item._id}
                renderItem={renderMessage}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            <View style={[styles.inputContainer, { paddingBottom: Platform.OS === 'ios' ? 85 : 78 }]}>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder="Type operational message..."
                        placeholderTextColor="#8E8E93"
                        value={inputText}
                        onChangeText={setInputText}
                        onSubmitEditing={handleSend}
                        returnKeyType="send"
                    />
                    <TouchableOpacity 
                        style={[styles.sendButton, inputText.trim() ? styles.sendButtonActive : null]} 
                        onPress={handleSend} 
                        disabled={!inputText.trim()}
                    >
                        <MaterialCommunityIcons name="send" size={20} color={inputText.trim() ? '#FFF' : '#8E8E93'} />
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#1C1C1E',
        backgroundColor: '#101010',
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FFF'
    },
    headerSubtitle: {
        fontSize: 11,
        color: '#FF3B30',
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginTop: 4
    },
    messageList: {
        padding: 16,
        paddingBottom: 32
    },
    messageBubble: {
        maxWidth: '82%',
        padding: 14,
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    messageMe: {
        alignSelf: 'flex-end',
        backgroundColor: '#FF3B30',
        borderBottomRightRadius: 4,
    },
    messageDispatch: {
        alignSelf: 'flex-start',
        backgroundColor: '#1C1C1E',
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: '#2C2C2E'
    },
    senderName: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.7)',
        marginBottom: 6,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 22,
    },
    timestamp: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.5)',
        alignSelf: 'flex-end',
        marginTop: 6
    },
    inputContainer: {
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: '#101010',
        borderTopWidth: 1,
        borderTopColor: '#1C1C1E',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1C1C1E',
        borderRadius: 28,
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#2C2C2E',
    },
    input: {
        flex: 1,
        minHeight: 40,
        maxHeight: 100,
        color: '#FFF',
        fontSize: 15,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#2C2C2E',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    sendButtonActive: {
        backgroundColor: '#FF3B30',
    }
});

export default CommunicationScreen;
