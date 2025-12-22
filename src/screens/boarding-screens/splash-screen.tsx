import { StyleSheet, Text, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import React, { useEffect } from 'react';
import { Colors, Fonts } from '../../themes';
import WavyBackgroundEffect from '../../components/wavy-effect-bg';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types/navigation-types';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

const SplashScreenBold = () => {
  const navigation = useNavigation<NavigationProp>();
  const user = useSelector((state: RootState) => state.user);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user.isAuthenticated) {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'tabs' }],
          }),
        );
      } else {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'auth' }],
          }),
        );
      }
    }, 3500);

    return () => clearTimeout(timer);
  }, [navigation, user.isAuthenticated]);

  return (
    <View style={styles.screen}>
      <WavyBackgroundEffect />
      <View style={styles.contentContainer}>
        <Text style={styles.brandName}>Cora</Text>
        <Text style={styles.tagline}>The heart of the discussion.</Text>

        <Text style={styles.footerText}>Connecting Communities</Text>
      </View>
    </View>
  );
};

export default SplashScreenBold;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: responsiveFontSize(5),
  },
  img: {
    width: responsiveWidth(35),
    height: responsiveWidth(35),
    marginBottom: responsiveFontSize(1),
  },
  brandName: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(5),
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  tagline: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(2.2),
    color: Colors.textSecondary,
  },
  footerText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.8),
    color: Colors.textSecondary,
  },
});
