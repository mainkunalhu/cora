import { ActivityIndicator, Dimensions, StyleSheet, View } from 'react-native';
import React from 'react';
import { Colors } from '../themes';

const { width, height } = Dimensions.get('screen');

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={'large'} color={Colors.background} />
    </View>
  );
};

export default LoadingScreen;

const styles = StyleSheet.create({
  container: {
    height,
    width,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    zIndex: 100,
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
});
