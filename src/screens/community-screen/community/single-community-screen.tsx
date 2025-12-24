import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import BackButton from '../../../components/back-button';
import {
  FullErrorScreen,
  SmallErrorScreen,
} from '../../../components/error-screens';
import { useQuery } from '@tanstack/react-query';
import {
  getCommunityInfo,
  JoinCommunity,
  LeaveCommunity,
} from '../../../services/community';
import {
  FullLoadingScreen,
  SmallLoadingScreen,
} from '../../../components/loading-screens';
import {
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import HeaderCard from '../../../components/ui/header-card';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '../../../themes';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import Lucide from '@react-native-vector-icons/lucide';
import { NavigationProp } from '../../../types/navigation-types';
import { getPostsByCommunity } from '../../../services/community-post';
import CommunityPostCard from '../../../components/ui/community-post-card';
import { SmallEmptyListScreen } from '../../../components/empty-list';

const SingleCommunityScreen = () => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const user = useSelector((state: RootState) => state.user);
  const { id } = (route.params as { id: string }) || { id: null };
  const [isJoining, setIsJoining] = useState(false);

  const { data, status } = useQuery({
    queryKey: ['community', id],
    queryFn: () => getCommunityInfo(id),
  });

  const { data: posts, status: postStatus } = useQuery({
    queryKey: ['community-post', id],
    queryFn: () => getPostsByCommunity(id),
  });

  const isJoined =
    data?.authorId === user.user?.uid
      ? true
      : data?.members.includes(user.user?.uid || '')
      ? true
      : false;
  const isAuthorId = data?.authorId === user.user?.uid;
  const [joinedState, setJoinedState] = useState(isJoined);

  const handleJoinedPress = async () => {
    if (data?.authorId === user.user?.uid || isJoining) {
      return;
    }

    if (user.user?.uid && data?.id) {
      setIsJoining(true); // Start loading
      try {
        if (joinedState) {
          await LeaveCommunity(user.user.uid, data.id);
          setJoinedState(false);
        } else {
          await JoinCommunity(user.user.uid, data.id);
          setJoinedState(true);
        }
      } catch (error) {
        console.error('Action failed', error);
      } finally {
        setIsJoining(false);
      }
    }
  };
  const handleEditPress = () => {
    navigation.navigate('edit-community', {
      id,
    });
  };
  const handleCreate = () => {
    navigation.navigate('create-community-post', {
      communityId: id,
    });
  };

  useEffect(() => {
    if (data && user.user?.uid) {
      const isOwner = data.authorId === user.user.uid;
      const isMember = data.members.includes(user.user.uid);
      setJoinedState(isOwner || isMember);
    }
  }, [data, user.user?.uid]);

  if (status === 'pending') {
    return (
      <>
        <BackButton />
        <FullLoadingScreen />
      </>
    );
  }

  if (data) {
    return (
      <View style={styles.flex}>
        <BackButton />
        {joinedState && (
          <Pressable style={styles.createBtn} onPress={handleCreate}>
            <Lucide
              name="square-plus"
              size={responsiveFontSize(6)}
              color={Colors.highlight}
            />
          </Pressable>
        )}
        <FlatList
          ListHeaderComponent={
            <View style={[{ paddingTop: insets.top + responsiveFontSize(6) }]}>
              <HeaderCard subTitle="Community" title={data.name} />
              <View style={styles.headerContainer}>
                <Text style={styles.description}>{data.description}</Text>
                <Text style={styles.stats}>
                  Total Members {data.members.length}
                </Text>
                <View style={styles.btns}>
                  <Pressable
                    onPress={handleJoinedPress}
                    disabled={isJoining} // Disable button while processing
                    style={[
                      styles.btn,
                      !joinedState && styles.notSelectedBtn,
                      isJoining && { opacity: 0.7 }, // Slight fade when disabled
                    ]}
                  >
                    {isJoining ? (
                      <ActivityIndicator
                        size="small"
                        color={
                          joinedState ? Colors.background : Colors.highlight
                        }
                      />
                    ) : (
                      <Text
                        style={[
                          styles.btnText,
                          !joinedState && styles.notSelectedBtnText,
                        ]}
                      >
                        {joinedState ? 'Joined' : 'Join'}
                      </Text>
                    )}
                  </Pressable>
                  {isAuthorId && (
                    <Pressable
                      onPress={handleEditPress}
                      style={[styles.btn, joinedState && styles.notSelectedBtn]}
                    >
                      <Text
                        style={[
                          styles.btnText,
                          joinedState && styles.notSelectedBtnText,
                        ]}
                      >
                        {'Edit'}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            postStatus === 'pending' ? (
              <SmallLoadingScreen />
            ) : postStatus === 'error' ? (
              <SmallErrorScreen />
            ) : (
              <SmallEmptyListScreen />
            )
          }
          data={posts?.data || []}
          renderItem={({ item }) => {
            return <CommunityPostCard item={item} key={item.id} />;
          }}
        />
      </View>
    );
  }

  return (
    <>
      <BackButton />
      <FullErrorScreen />
    </>
  );
};

export default SingleCommunityScreen;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
    position: 'relative',
  },
  headerContainer: {
    gap: responsiveFontSize(1.5),
    paddingHorizontal: responsiveWidth(6),
  },
  description: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.5),
    color: Colors.textSecondary,
  },
  stats: {
    fontFamily: Fonts.semibold,
    fontSize: responsiveFontSize(1.5),
    color: Colors.highlight,
  },

  btn: {
    backgroundColor: Colors.highlight,
    borderRadius: responsiveFontSize(10),
    width: responsiveFontSize(20),
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: responsiveFontSize(1.2),
  },
  btnText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(2),
    color: Colors.background,
  },

  notSelectedBtn: {
    backgroundColor: Colors.background,
    borderWidth: responsiveFontSize(0.4),
    borderColor: Colors.highlight,
  },
  notSelectedBtnText: {
    color: Colors.highlight,
  },
  createBtn: {
    position: 'absolute',
    bottom: responsiveFontSize(4),
    right: responsiveFontSize(3),
    zIndex: 100,
  },
  btns: {
    flexDirection: 'row',
    gap: responsiveFontSize(2),
  },
});
