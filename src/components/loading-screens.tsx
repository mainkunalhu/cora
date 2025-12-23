import { ActivityIndicator, Dimensions, StyleSheet, View } from 'react-native';
import React from 'react';
import { Colors } from '../themes';

const { width, height } = Dimensions.get('screen');

const FullLoadingScreen = () => {
  return (
    <View style={[styles.container, styles.big]}>
      <ActivityIndicator size={'large'} color={Colors.highlight} />
    </View>
  );
};

const SmallLoadingScreen = () => {
  return (
    <View style={[styles.container, styles.small]}>
      <ActivityIndicator size={'large'} color={Colors.highlight} />
    </View>
  );
};

export { FullLoadingScreen, SmallLoadingScreen };

const styles = StyleSheet.create({
  container: {
    width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  big: {
    height,
  },
  small: {
    height: height * 0.37,
  },
});
