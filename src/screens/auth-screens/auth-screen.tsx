import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useState, Activity } from 'react';
import { Colors, Fonts } from '../../themes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import SignInSection from './sections/signin-section';
import LoginSection from './sections/login-section';
import GoogleLoginSection from './sections/google-auth';
import LoadingScreen from '../../components/loading-screen';

const MainAuthScreen = () => {
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  const handleLoading = (state: boolean) => setLoading(state);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}
    >
      <Activity mode={loading ? 'visible' : 'hidden'}>
        <LoadingScreen />
      </Activity>
      <FlatList
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + responsiveFontSize(5) },
        ]}
        showsVerticalScrollIndicator={false}
        data={null}
        renderItem={null}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            {/* Brand Identity */}
            <FastImage
              source={require('../../assets/img/logo.png')}
              style={styles.logo}
              resizeMode={FastImage.resizeMode.contain}
            />

            <Activity mode={activeTab === 1 ? 'visible' : 'hidden'}>
              <Text style={styles.title}>Create Account</Text>
            </Activity>

            <Activity mode={activeTab === 1 ? 'hidden' : 'visible'}>
              <Text style={styles.title}>Welcome Back</Text>
            </Activity>

            <Activity mode={activeTab === 1 ? 'visible' : 'hidden'}>
              <Text style={styles.subtitle}>
                Join the Cora community and start your journey.
              </Text>
            </Activity>

            <Activity mode={activeTab === 1 ? 'hidden' : 'visible'}>
              <Text style={styles.subtitle}>
                Login to see what’s happening in your circles.
              </Text>
            </Activity>

            {/* Modern Minimalist Tab Switcher */}
            <View style={styles.tabContainer}>
              <Pressable
                style={[styles.tabButton, activeTab === 1 && styles.activeTab]}
                onPress={() => setActiveTab(1)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 1 && styles.activeTabText,
                  ]}
                >
                  Sign Up
                </Text>
              </Pressable>
              <Pressable
                style={[styles.tabButton, activeTab === 2 && styles.activeTab]}
                onPress={() => setActiveTab(2)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 2 && styles.activeTabText,
                  ]}
                >
                  Login
                </Text>
              </Pressable>
            </View>

            <View style={styles.formWrapper}>
              <Activity mode={activeTab === 1 ? 'visible' : 'hidden'}>
                <SignInSection handleLoading={handleLoading} />
              </Activity>
              <Activity mode={activeTab === 2 ? 'visible' : 'hidden'}>
                <LoginSection handleLoading={handleLoading} />
              </Activity>
            </View>

            <GoogleLoginSection handleLoading={handleLoading} />
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
};

export default MainAuthScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(6),
    paddingBottom: responsiveFontSize(5),
  },
  headerContainer: {
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: responsiveFontSize(3),
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(3.5),
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.8),
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: responsiveFontSize(4),
  },
  // Tab Switcher
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'hsl(0, 0%, 96%)',
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginBottom: responsiveFontSize(3),
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: Colors.accent,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tabText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.8),
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.textPrimary,
  },
  formWrapper: {
    width: '100%',
    marginBottom: responsiveFontSize(3),
  },
  // Divider Styles
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: responsiveFontSize(2),
    width: '100%',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: 'hsl(0, 0%, 90%)',
  },
  dividerText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.6),
    color: Colors.textSecondary,
    marginHorizontal: 10,
  },
});
