import React from 'react';
import { Dimensions, StyleSheet, Text, View, Pressable } from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useQuery } from '@tanstack/react-query';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';

import { getUserInfo } from '../../services/users';
import { Colors, Fonts } from '../../themes';
import { FullLoadingScreen } from '../../components/loading-screens';
import { FullErrorScreen } from '../../components/error-screens';
import BackButton from '../../components/back-button';
import UsersTabsContainer from './users-tabs/users-tab-container';

const { width } = Dimensions.get('screen');

const UserProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const { id } = (route.params as { id: string }) || { id: '' };

  const { data: userData, status } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUserInfo(id),
    enabled: !!id,
  });

  if (status === 'pending') return <FullLoadingScreen />;
  if (status === 'error' || !userData) return <FullErrorScreen />;

  const handleFollow = () => console.log('Follow Toggle');
  const handleChat = () => console.log('Open Chat');

  return (
    <View
      style={[styles.flex, { paddingTop: insets.top + responsiveFontSize(5) }]}
    >
      <BackButton />

      {/* 3. IDENTITY HEADER (Vertical Bar Style) */}
      <View style={styles.identityHeader}>
        <View style={styles.sideBar} />
        <View style={styles.textStack}>
          <Text style={styles.labelSub}>Member Identity</Text>
          <Text style={styles.nameText}>{userData.name}</Text>
          <Text style={styles.handleText}>@{userData.email.split('@')[0]}</Text>
        </View>
      </View>

      {/* 4. ACTION BUTTONS & STATS */}
      <View style={styles.contentPadding}>
        <View style={styles.actionRow}>
          <Pressable onPress={handleFollow} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Follow User</Text>
          </Pressable>
          <Pressable onPress={handleChat} style={styles.secondaryBtn}>
            <Lucide name="message-circle" size={22} color={Colors.highlight} />
          </Pressable>
        </View>

        <View style={styles.statsSlab}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{userData.followersCounts || 0}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.vDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{userData.followingCounts || 0}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>
      </View>

      <UsersTabsContainer userId={userData.id} />
    </View>
  );
};

export default UserProfileScreen;

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  topNav: {
    backgroundColor: Colors.background,
    paddingBottom: 10,
  },
  heroSection: {
    height: responsiveHeight(25),
    width: width,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bgLabel: {
    position: 'absolute',
    top: -20,
    right: -20,
    fontSize: responsiveFontSize(18),
    fontFamily: Fonts.bold,
    color: Colors.highlight,
    opacity: 0.04,
    letterSpacing: -10,
  },
  accentCircle: {
    position: 'absolute',
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: 100,
    backgroundColor: Colors.highlight,
    top: -50,
    left: -50,
    opacity: 0.03,
  },
  avatarContainer: {
    paddingHorizontal: responsiveWidth(6),
    marginBottom: -responsiveHeight(2),
  },
  avatarOuter: {
    width: width * 0.28,
    height: width * 0.28,
    backgroundColor: Colors.background,
    borderRadius: 30, // Squircle look
    padding: 5,
    elevation: 10,
    shadowColor: Colors.highlight,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  avatarInner: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullImg: { width: '100%', height: '100%' },

  // Vertical Bar Header Styles
  identityHeader: {
    flexDirection: 'row',
    marginTop: responsiveHeight(5),
    paddingHorizontal: responsiveWidth(6),
    alignItems: 'center',
  },
  sideBar: {
    width: 6,
    height: '70%',
    backgroundColor: Colors.highlight,
    borderRadius: 2,
    marginRight: 15,
  },
  textStack: { flex: 1 },
  labelSub: {
    fontFamily: Fonts.medium,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 3,
    color: Colors.highlight,
    opacity: 0.5,
  },
  nameText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(3.5),
    color: Colors.highlight,
    lineHeight: responsiveFontSize(4),
  },
  handleText: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  contentPadding: {
    paddingHorizontal: responsiveWidth(6),
    marginTop: responsiveHeight(3),
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: Colors.highlight,
    height: 55,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: Fonts.bold,
    color: Colors.background,
    fontSize: 15,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  secondaryBtn: {
    width: 55,
    height: 55,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statsSlab: {
    flexDirection: 'row',
    paddingVertical: responsiveFontSize(2),
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.highlight,
  },
  statLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  vDivider: {
    width: 1,
    height: '40%',
    backgroundColor: Colors.highlight,
    opacity: 0.1,
    alignSelf: 'center',
  },
  tabSection: {
    flex: 1,
    minHeight: responsiveHeight(50),
  },
});
