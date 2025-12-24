import { FlatList, StyleSheet, View } from 'react-native';
import React from 'react';
import HeaderCard from '../../components/ui/header-card';
import { SmallEmptyListScreen } from '../../components/empty-list';

const NotificationScreen = () => {
  return (
    <FlatList
      ListHeaderComponent={
        <View style={[styles.top]}>
          <HeaderCard subTitle="Recent alerts." title="Notifications" />
        </View>
      }
      ListEmptyComponent={<SmallEmptyListScreen />}
      data={[]}
      renderItem={null}
    />
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  top: {
    flex: 1,
  },
});
