import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import firestore from '@react-native-firebase/firestore';
import {
  KeyboardAvoidingView,
  KeyboardProvider,
} from 'react-native-keyboard-controller';
import { LegendList } from '@legendapp/list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lucide } from '@react-native-vector-icons/lucide';

import { RootState } from '../../../store/store';
// Updated imports to use the new non-gifted-chat service
import {
  createChatRoom,
  getRoomId,
  sendMessage,
  ChatMessage,
} from '../../../services/chat';
import { Colors, Fonts } from '../../../themes';
import { responsiveFontSize } from 'react-native-responsive-dimensions';

const ParticularChatScreen = () => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const user = useSelector((state: RootState) => state.user.user);

  const navigation = useNavigation();
  const hanlePress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { userId, userName } = route.params as {
    userId: string;
    userName: string;
  };

  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const roomId = getRoomId(user?.uid || '', userId);

  useEffect(() => {
    const initChat = async () => {
      try {
        if (user?.uid) {
          // Now passing current user's name so the recipient sees it
          await createChatRoom(
            user.uid,
            user.displayName || 'User',
            userId,
            userName,
          );
        }
      } catch (e) {
        console.error('Room Init Error:', e);
      }
    };
    initChat();

    const unsubscribe = firestore()
      .collection('chats')
      .doc(roomId)
      .collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot(
        querySnapshot => {
          if (!querySnapshot) return;

          const allMessages = querySnapshot.docs
            .map(doc => {
              const data = doc.data();
              if (!data) return null;

              return {
                _id: doc.id,
                ...data,
                createdAt: data.createdAt
                  ? data.createdAt.toDate()
                  : new Date(),
              };
            })
            .filter(msg => msg !== null);

          setMessages(allMessages);
        },
        error => console.error('Chat Snapshot Error:', error),
      );

    return () => unsubscribe();
  }, [roomId, user?.uid, userId, userName]);

  const handleSend = async () => {
    const trimmedText = inputText.trim();
    if (trimmedText.length === 0 || !user?.uid || !roomId) return;

    setInputText(''); // Clear UI immediately

    try {
      const messageData: ChatMessage = {
        text: trimmedText,
        user: {
          _id: user.uid,
          name: user.displayName || 'Me',
        },
      };
      // This will now use set(merge:true) internally
      await sendMessage(roomId, messageData);
    } catch (err) {
      console.error('Send failed:', err);
      // If it fails, put the text back so user doesn't lose it
      setInputText(trimmedText);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      if (!item?.user) return null;

      const isMine = item.user._id === user?.uid;
      return (
        <View
          style={[
            styles.bubbleWrapper,
            isMine ? styles.myMsg : styles.theirMsg,
          ]}
        >
          <View
            style={[
              styles.bubble,
              isMine ? styles.myBubble : styles.theirBubble,
            ]}
          >
            <Text
              style={[
                styles.msgText,
                isMine ? styles.myText : styles.theirText,
              ]}
            >
              {item.text || ''}
            </Text>
          </View>
        </View>
      );
    },
    [user?.uid],
  );

  return (
    <KeyboardProvider>
      <View style={styles.container}>
        <View
          style={[
            styles.header,
            { paddingTop: insets.top + responsiveFontSize(2) },
          ]}
        >
          <Pressable
            onPress={hanlePress}
            style={[
              {
                paddingHorizontal: responsiveFontSize(2),
                paddingVertical: responsiveFontSize(1),
              },
            ]}
          >
            <Lucide
              name="arrow-big-left-dash"
              color={Colors.highlight}
              size={responsiveFontSize(3.5)}
            />
          </Pressable>
          <Text style={styles.headerTitle}>{userName || 'Chat'}</Text>
        </View>

        <KeyboardAvoidingView
          behavior={
            Platform.OS === 'ios' ? 'padding' : 'translate-with-padding'
          }
          style={styles.flex}
          keyboardVerticalOffset={0}
        >
          <LegendList
            data={messages}
            renderItem={renderItem}
            keyExtractor={item => item._id}
            estimatedItemSize={70}
            contentContainerStyle={styles.listContent}
            alignItemsAtEnd
            showsVerticalScrollIndicator={false}
            maintainScrollAtEnd
            recycleItems={true}
          />

          <View
            style={[
              styles.inputContainer,
              { paddingBottom: Math.max(insets.bottom, 15) },
            ]}
          >
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor={Colors.textSecondary}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <Pressable
              onPress={handleSend}
              style={({ pressed }) => [
                styles.sendButton,
                { opacity: pressed || inputText.trim().length === 0 ? 0.6 : 1 },
              ]}
              disabled={inputText.trim().length === 0}
            >
              <Lucide name="send" size={20} color={Colors.background} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </KeyboardProvider>
  );
};

// ... Styles remain the same (included in the previous snippet)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: responsiveFontSize(1),
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.highlight,
    marginLeft: 15,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingVertical: 20,
  },
  bubbleWrapper: {
    marginBottom: 10,
    flexDirection: 'row',
  },
  myMsg: { justifyContent: 'flex-end' },
  theirMsg: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
  },
  myBubble: {
    backgroundColor: Colors.highlight,
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontFamily: Fonts.medium,
    fontSize: 15,
  },
  myText: { color: Colors.background },
  theirText: { color: Colors.highlight },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 10,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.border,
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    maxHeight: 100,
    fontFamily: Fonts.medium,
    color: Colors.highlight,
  },
  sendButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: Colors.highlight,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ParticularChatScreen;
