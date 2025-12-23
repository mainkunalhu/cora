import { Text, Dimensions, StyleSheet, View } from 'react-native';
import React from 'react';
import { Colors, Fonts } from '../themes';
import { responsiveFontSize } from 'react-native-responsive-dimensions';

const { width, height } = Dimensions.get('screen');

const FullErrorScreen = () => {
  return (
    <View style={[styles.container, styles.big]}>
      <Text style={styles.text}>We’re having trouble finding your data.</Text>
    </View>
  );
};

const SmallErrorScreen = () => {
  return (
    <View style={[styles.container, styles.small]}>
      <Text style={styles.text}>We’re having trouble finding your data.</Text>
    </View>
  );
};

export { FullErrorScreen, SmallErrorScreen };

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
  text: {
    fontSize: responsiveFontSize(2),
    fontFamily: Fonts.bold,
    color: Colors.highlight,
  },
});
