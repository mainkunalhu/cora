import { FlatList, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { responsiveFontSize } from 'react-native-responsive-dimensions';

const PostsTabs = () => {
  return (
    <FlatList
      data={null}
      renderItem={null}
      ListHeaderComponent={
        <View>
          <Text style={styles.text}>Posts</Text>
        </View>
      }
    />
  );
};

export default PostsTabs;

const styles = StyleSheet.create({
  text: {
    fontSize: responsiveFontSize(2),
    color: 'black',
  },
});
