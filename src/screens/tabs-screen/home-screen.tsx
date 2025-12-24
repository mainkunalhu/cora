import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useInfiniteQuery, InfiniteData } from '@tanstack/react-query'; // Added InfiniteData
import { LegendList } from '@legendapp/list';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { getHomeFeedPosts } from '../../services/community-post';
import CommunityPostCard from '../../components/ui/community-post-card';
import {
  FullLoadingScreen,
  SmallLoadingScreen,
} from '../../components/loading-screens';
import { FullErrorScreen } from '../../components/error-screens';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { CommunityPostType } from '../../types/community-post';
import { Colors } from '../../themes';
import HeaderCard from '../../components/ui/header-card';

interface PostPage {
  data: CommunityPostType[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot | null;
}

const HomeScreen = () => {
  const {
    data,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery<
    PostPage,
    Error,
    InfiniteData<PostPage>,
    string[],
    FirebaseFirestoreTypes.QueryDocumentSnapshot | null
  >({
    queryKey: ['home-feed'],
    queryFn: ({ pageParam }) => getHomeFeedPosts(10, pageParam),
    initialPageParam: null,
    getNextPageParam: lastPage => lastPage.lastVisible,
  });

  const posts = data?.pages.flatMap((page: PostPage) => page.data) ?? [];

  if (status === 'pending') {
    return <FullLoadingScreen />;
  }

  if (status === 'error') {
    return <FullErrorScreen />;
  }

  const renderFooter = () => {
    if (!isFetchingNextPage) return <View style={styles.footerSpacer} />;
    return (
      <View style={styles.smallLoadingContainer}>
        <SmallLoadingScreen />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LegendList
        data={posts}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CommunityPostCard item={item} />}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListHeaderComponent={
          <HeaderCard subTitle="Discovery" title="Community Pulses." />
        }
        ListFooterComponent={renderFooter}
        contentContainerStyle={[styles.listContent]}
        estimatedItemSize={150}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    paddingBottom: responsiveHeight(5),
  },
  smallLoadingContainer: {
    paddingVertical: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSpacer: {
    height: responsiveHeight(5),
  },
});
