import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';

import { FollowUser, getUserInfo, UnfollowUser } from '../../services/users';
import { Colors, Fonts } from '../../themes';
import { FullLoadingScreen } from '../../components/loading-screens';
import { FullErrorScreen } from '../../components/error-screens';
import BackButton from '../../components/back-button';
import UsersTabsContainer from './users-tabs/users-tab-container';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { NavigationProp } from '../../types/navigation-types';
const UserProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const queryClient = useQueryClient();
  const currentUser = useSelector((state: RootState) => state.user.user);
  const { id } = (route.params as { id: string }) || { id: '' };

  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  const { data: userData, status } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUserInfo(id),
    enabled: !!id,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser?.uid) return;

      return isFollowing
        ? await UnfollowUser(currentUser.uid, id)
        : await FollowUser(currentUser.uid, id);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['user', id] });
      const prevFollowing = isFollowing;

      setIsFollowing(!prevFollowing);
      setFollowerCount(prev => (prevFollowing ? prev - 1 : prev + 1));

      return { prevFollowing };
    },
    onError: (_err, _variables, context) => {
      setIsFollowing(context?.prevFollowing ?? false);
      setFollowerCount(prev => (context?.prevFollowing ? prev + 1 : prev - 1));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] });

      queryClient.invalidateQueries({ queryKey: ['user', currentUser?.uid] });
    },
  });

  useEffect(() => {
    if (userData && currentUser && !followMutation.isPending) {
      const followersList = userData?.following || [];
      setIsFollowing(followersList.includes(currentUser.uid || ''));
      setFollowerCount(userData.followersCounts || 0);
    }
  }, [userData, currentUser, id, followMutation.isPending]);

  const handleFollow = () => {
    if (currentUser?.uid === id) return;
    followMutation.mutate();
  };

  const handleChat = () => {
    if (userData) {
      navigation.navigate('single-chat', {
        userId: userData.id || '',
        userName: userData.name || '',
      });
    }
  };

  if (status === 'pending') return <FullLoadingScreen />;
  if (status === 'error' || !userData) return <FullErrorScreen />;

  const dynamicBtnStyle = [
    styles.primaryBtn,
    isFollowing && styles.activeBtn,
    currentUser?.uid === id && styles.disabledBtn,
  ];

  const dynamicTextStyle = [
    styles.primaryBtnText,
    isFollowing && styles.activeText,
  ];

  return (
    <View
      style={[styles.flex, { paddingTop: insets.top + responsiveFontSize(5) }]}
    >
      <BackButton />

      <View style={styles.identityHeader}>
        <View style={styles.sideBar} />
        <View style={styles.textStack}>
          <Text style={styles.labelSub}>Member Identity</Text>
          <Text style={styles.nameText}>{userData.name}</Text>
          <Text style={styles.handleText}>
            @{userData.email?.split('@')[0]}
          </Text>
        </View>
      </View>

      <View style={styles.contentPadding}>
        <View style={styles.actionRow}>
          <Pressable
            onPress={handleFollow}
            disabled={followMutation.isPending || currentUser?.uid === id}
            style={dynamicBtnStyle}
          >
            {followMutation.isPending ? (
              <ActivityIndicator
                color={isFollowing ? Colors.highlight : Colors.background}
              />
            ) : (
              <Text style={dynamicTextStyle}>
                {isFollowing ? 'Unfollow' : 'Follow User'}
              </Text>
            )}
          </Pressable>
          <Pressable onPress={handleChat} style={styles.secondaryBtn}>
            <Lucide name="message-circle" size={22} color={Colors.highlight} />
          </Pressable>
        </View>

        <View style={styles.statsSlab}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{followerCount}</Text>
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
  activeBtn: {
    backgroundColor: Colors.border,
    borderWidth: 1,
    borderColor: Colors.highlight,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  primaryBtnText: {
    fontFamily: Fonts.bold,
    color: Colors.background,
    fontSize: 15,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  activeText: {
    color: Colors.highlight,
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
});
