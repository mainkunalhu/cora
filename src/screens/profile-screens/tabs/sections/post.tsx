import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useInfiniteQuery, InfiniteData } from '@tanstack/react-query';
import { LegendList } from '@legendapp/list';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { useSelector } from 'react-redux';
import { responsiveHeight } from 'react-native-responsive-dimensions';

import { getPostsByUserId } from '../../../../services/community-post';
import { CommunityPostType } from '../../../../types/community-post';
import { RootState } from '../../../../store/store';

import CommunityPostCard from '../../../../components/ui/community-post-card';
import { SmallLoadingScreen } from '../../../../components/loading-screens';
import { SmallErrorScreen } from '../../../../components/error-screens';
import { SmallEmptyListScreen } from '../../../../components/empty-list';

interface PostPage {
  data: CommunityPostType[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot | null;
}

const PostsTabs = () => {
  const { user } = useSelector((state: RootState) => state.user);

  const {
    data,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
    error,
  } = useInfiniteQuery<
    PostPage,
    Error,
    InfiniteData<PostPage>,
    string[],
    FirebaseFirestoreTypes.QueryDocumentSnapshot | null
  >({
    queryKey: ['user-posts', user?.uid || ''],
    queryFn: ({ pageParam }) =>
      getPostsByUserId(user?.uid || '', 10, pageParam),
    initialPageParam: null,
    getNextPageParam: lastPage => lastPage.lastVisible,
    enabled: !!user?.uid,
  });
  console.log(error);

  const posts = data?.pages.flatMap(page => page.data) ?? [];

  if (status === 'pending') {
    return <SmallLoadingScreen />;
  }

  if (status === 'error') {
    return <SmallErrorScreen />;
  }

  const renderFooter = () => {
    if (!isFetchingNextPage) return <View style={styles.footerSpacer} />;
    return <SmallLoadingScreen />;
  };

  return (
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
      ListEmptyComponent={<SmallEmptyListScreen />}
      ListFooterComponent={renderFooter}
      contentContainerStyle={styles.listContent}
      estimatedItemSize={140}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default PostsTabs;

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: responsiveHeight(5),
  },
  footerSpacer: {
    height: responsiveHeight(5),
  },
});
