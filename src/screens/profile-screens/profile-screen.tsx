import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getUserInfo } from '../../services/users';
import { RootState } from '../../store/store';
import { Colors, Fonts } from '../../themes';
import { FullLoadingScreen } from '../../components/loading-screens';
import { FullErrorScreen } from '../../components/error-screens';
import TabsContainer from './tabs/tabs-container';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_LOGIN_WEB_TOKEN } from '@env';
import Auth from '@react-native-firebase/auth';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types/navigation-types';
import { clearUserSession } from '../../utils/auth-storage';
import { logoutSuccess } from '../../store/reducers/user';

const { width } = Dimensions.get('screen');

const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.user);
  const userId = user?.uid || '';

  const { data: userData, status } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getUserInfo(userId),
    enabled: !!userId,
  });

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_LOGIN_WEB_TOKEN,
    });
  }, []);
  const handleLogOut = async () => {
    try {
      await GoogleSignin.signOut();
      await Auth().signOut();
      await clearUserSession();
      dispatch(logoutSuccess());
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'splash' }],
        }),
      );
    } catch (error) {
      console.error(error);
    }
  };

  if (status === 'pending') return <FullLoadingScreen />;

  if (userData) {
    return (
      <View style={styles.flex}>
        <View
          style={[
            styles.container,
            { paddingTop: insets.top + responsiveFontSize(4) },
          ]}
        >
          <View style={[styles.topBg, { height: insets.top + width * 0.25 }]} />

          <Pressable
            style={[styles.editPill, { top: insets.top + width * 0.2 }]}
            onPress={handleLogOut}
          >
            <Text style={styles.editPillText}>Logout</Text>
            <Lucide name="log-out" size={14} color={Colors.background} />
          </Pressable>

          {/* 3. AVATAR */}
          <View style={styles.imgBox}>
            <View style={styles.iconContainer}>
              <Lucide
                name="user"
                size={responsiveFontSize(5)}
                color={Colors.highlight}
              />
            </View>
            {userData.profileImg && (
              <FastImage
                source={{ uri: userData.profileImg }}
                resizeMode={FastImage.resizeMode.cover}
                style={styles.img}
              />
            )}
          </View>

          {/* 4. IDENTITY SECTION */}
          <View style={styles.identityBox}>
            <Text style={styles.name}>{userData.name}</Text>
            <Text style={styles.emailSub}>{userData.email}</Text>
          </View>

          {/* 5. HORIZONTAL STATS */}
          <View style={styles.countsBox}>
            <View style={styles.statGroup}>
              <Text style={styles.statCount}>
                {userData?.followingCounts || 0}
              </Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>

            <View style={styles.vDivider} />

            <View style={styles.statGroup}>
              <Text style={styles.statCount}>
                {userData?.followersCounts || 0}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>
        </View>
        <TabsContainer />
      </View>
    );
  }

  return <FullErrorScreen />;
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    paddingHorizontal: responsiveFontSize(2.4),
    width,
    backgroundColor: Colors.background,
  },
  topBg: {
    position: 'absolute',
    backgroundColor: Colors.border,
    width,
    opacity: 0.5,
  },

  editPill: {
    position: 'absolute',

    right: responsiveFontSize(2.4),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.highlight,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    gap: 8,
  },
  editPillText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.background,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  imgBox: {
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: responsiveFontSize(100),
    overflow: 'hidden',
    backgroundColor: Colors.background,
    borderWidth: 4,
    borderColor: Colors.background,
  },
  img: {
    width: '100%',
    height: '100%',
  },
  iconContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.border,
  },
  identityBox: {
    marginTop: responsiveFontSize(2),
  },
  name: {
    fontSize: responsiveFontSize(3.2),
    fontFamily: Fonts.bold,
    color: Colors.highlight,
    lineHeight: responsiveFontSize(4),
  },
  emailSub: {
    fontSize: responsiveFontSize(1.6),
    fontFamily: Fonts.medium,
    color: Colors.highlight,
    opacity: 0.6,
  },
  countsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveFontSize(3),
    backgroundColor: Colors.border,
    padding: 15,
    borderRadius: 15,
    opacity: 0.8,
  },
  statGroup: {
    flex: 1,
    alignItems: 'center',
  },
  statCount: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: Colors.highlight,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: Fonts.semibold,
    color: Colors.highlight,
    textTransform: 'uppercase',
    opacity: 0.7,
  },
  vDivider: {
    width: 1,
    height: '60%',
    backgroundColor: Colors.highlight,
    opacity: 0.2,
  },
});

export default ProfileScreen;
