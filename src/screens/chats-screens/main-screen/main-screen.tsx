import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import firestore from '@react-native-firebase/firestore';
import { LegendList } from '@legendapp/list'; // High performance replacement for FlatList

import { RootState } from '../../../store/store';
import { Colors, Fonts } from '../../../themes';
import HeaderCard from '../../../components/ui/header-card';
import { SmallEmptyListScreen } from '../../../components/empty-list';
import { NavigationProp } from '../../../types/navigation-types';

const ChatScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const user = useSelector((state: RootState) => state.user.user);
  const [rooms, setRooms] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = firestore()
      .collection('chats')
      .where('participants', 'array-contains', user.uid)
      .orderBy('updatedAt', 'desc')
      .onSnapshot(
        snap => {
          // 1. Safety Check: If snap exists and has docs
          if (!snap || snap.empty) {
            setRooms([]);
            return;
          }

          const chatRooms = snap.docs
            .map(doc => {
              const data = doc.data();
              // Safety: if document exists but participants array is missing
              if (!data || !data.participants) return null;

              const otherId = data.participants.find(
                (p: string) => p !== user.uid,
              );
              // Safety: check if participantNames exists
              const otherName = data.participantNames?.[otherId] || 'User';

              return {
                id: doc.id,
                ...data,
                otherId,
                otherName,
              };
            })
            .filter(room => room !== null && room.otherId); // Ensure otherId exists

          setRooms(chatRooms);
        },
        error => {
          console.error('Firestore Snapshot Error: ', error);
        },
      );

    return () => unsubscribe();
  }, [user?.uid]);

  const renderChatItem = ({ item }: { item: any }) => {
    // Defensive check for rendering
    if (!item || !item.otherName) return null;

    return (
      <Pressable
        onPress={() =>
          navigation.navigate('single-chat', {
            userId: item.otherId,
            userName: item.otherName,
          })
        }
        style={styles.chatItem}
      >
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {item.otherName[0]?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.chatInfo}>
          <Text style={styles.name}>{item.otherName}</Text>
          <Text style={styles.lastMsg} numberOfLines={1}>
            {item.lastMessage || 'No messages yet'}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LegendList
        data={rooms}
        keyExtractor={item => item.id}
        renderItem={renderChatItem}
        estimatedItemSize={80}
        ListHeaderComponent={
          <View style={styles.top}>
            <HeaderCard subTitle="Dialogues" title="Your Active Chats." />
          </View>
        }
        ListEmptyComponent={<SmallEmptyListScreen />}
        contentContainerStyle={styles.listPadding}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listPadding: { paddingBottom: 100 },
  chatItem: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.highlight,
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
  chatInfo: { marginLeft: 15, flex: 1 },
  name: { color: Colors.highlight, fontFamily: Fonts.bold, fontSize: 16 },
  lastMsg: {
    color: Colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 13,
    marginTop: 2,
  },
});

export default ChatScreen;
