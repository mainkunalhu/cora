import { Pressable, StyleSheet } from 'react-native';
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import Lucide from '@react-native-vector-icons/lucide';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors } from '../themes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BackButton = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const hanlePress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  return (
    <Pressable
      onPress={hanlePress}
      style={[styles.container, { top: insets.top + responsiveFontSize(4) }]}
    >
      <Lucide
        name="arrow-big-left-dash"
        color={Colors.highlight}
        size={responsiveFontSize(3.5)}
      />
    </Pressable>
  );
};

export default BackButton;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    paddingHorizontal: responsiveFontSize(3),
    paddingVertical: responsiveFontSize(1),
    zIndex: 100,
  },
});
