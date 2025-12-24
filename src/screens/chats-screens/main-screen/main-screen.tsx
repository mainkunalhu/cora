import { FlatList, StyleSheet, View } from 'react-native';
import React from 'react';

import HeaderCard from '../../../components/ui/header-card';
import { SmallEmptyListScreen } from '../../../components/empty-list';

const ChatScreen = () => {
  return (
    <FlatList
      ListHeaderComponent={
        <View style={[styles.top]}>
          <HeaderCard subTitle="Dialogues" title="Your Active Chats." />
        </View>
      }
      ListEmptyComponent={<SmallEmptyListScreen />}
      data={[]}
      renderItem={null}
    />
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  top: {
    flex: 1,
  },
});
