import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  useQuery,
  useMutation,
  useInfiniteQuery,
  useQueryClient,
  InfiniteData,
} from '@tanstack/react-query';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import {
  getCommunityPostInfo,
  UpVoteCommunityPost,
  DownVoteCommunityPost,
} from '../../../services/community-post';
import { CreateComment, getCommentsByPost } from '../../../services/comments';

import { FullLoadingScreen } from '../../../components/loading-screens';
import { FullErrorScreen } from '../../../components/error-screens';
import { SmallLoadingScreen } from '../../../components/loading-screens';
import { SmallEmptyListScreen } from '../../../components/empty-list';
import BackButton from '../../../components/back-button';
import CommentCard from '../../../components/ui/comment-card';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../../themes';
import { RootState } from '../../../store/store';
import { useSelector } from 'react-redux';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import Lucide from '@react-native-vector-icons/lucide';
import { CommentsType } from '../../../types/comments';
import { NavigationProp } from '../../../types/navigation-types';

interface CommentPage {
  data: CommentsType[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot | null;
}

const SingleCommunityPostScreen = () => {
  const route = useRoute();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const user = useSelector((state: RootState) => state.user.user);
  const { id } = (route.params as { id: string }) || { id: '' };

  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [voteCount, setVoteCount] = useState(0);

  const { data, status } = useQuery({
    queryKey: ['single-post', id],
    queryFn: () => getCommunityPostInfo(id),
  });
  const isAuthor = data?.userId === user?.uid;

  const handleEditPost = () => {
    if (data?.id) {
      navigation.navigate('edit-community-post', {
        id: data.id,
      });
    }
  };

  const {
    data: commentsData,
    status: commentStatus,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery<
    CommentPage,
    Error,
    InfiniteData<CommentPage>,
    string[],
    FirebaseFirestoreTypes.QueryDocumentSnapshot | null
  >({
    queryKey: ['post-comments', id],
    queryFn: ({ pageParam }) => getCommentsByPost(id, 10, pageParam),
    initialPageParam: null,
    getNextPageParam: lastPage => lastPage.lastVisible,
  });

  // SYNC VOTE STATE
  useEffect(() => {
    if (data) {
      setLiked(data.upVotesCandidates?.includes(user?.uid || '') || false);
      setVoteCount(data.upVotes || 0);
    }
  }, [data, user?.uid]);

  // CREATE COMMENT MUTATION
  const mutation = useMutation({
    mutationFn: (newComment: any) => CreateComment(newComment),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['post-comments', id] });
      queryClient.invalidateQueries({ queryKey: ['single-post', id] });
    },
  });

  const handleVote = async () => {
    if (!user?.uid || !data) return;
    const newLikedState = !liked;
    setLiked(newLikedState);
    setVoteCount(prev => (newLikedState ? prev + 1 : prev - 1));

    try {
      if (newLikedState) {
        await UpVoteCommunityPost(data.id, user.uid);
      } else {
        await DownVoteCommunityPost(data.id, user.uid);
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setLiked(!newLikedState);
      setVoteCount(prev => (newLikedState ? prev - 1 : prev + 1));
    }
  };

  const handleSendComment = () => {
    if (!commentText.trim() || !user) return;
    mutation.mutate({
      postId: id,
      userId: user.uid,
      userName: user.displayName || 'Anonymous',
      content: commentText.trim(),
      isReply: false,
    });
  };

  const flattenedComments =
    commentsData?.pages.flatMap((page: CommentPage) => page.data) || [];

  if (status === 'pending') return <FullLoadingScreen />;
  if (status === 'error' || !data) return <FullErrorScreen />;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.listContainer}
    >
      <BackButton />
      <FlatList
        data={flattenedComments}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CommentCard item={item} />}
        onEndReached={() => {
          if (hasNextPage) fetchNextPage();
        }}
        ListHeaderComponent={
          <View
            style={[
              styles.header,
              { paddingTop: responsiveFontSize(10) + insets.top },
            ]}
          >
            <Text style={styles.title}>{data.title}</Text>
            <Text style={styles.description}>{data.description}</Text>
            <View style={styles.footer}>
              <View style={styles.interactionRow}>
                <Pressable onPress={handleVote} style={styles.iconGroup}>
                  <MaterialDesignIcons
                    name={liked ? 'star' : 'star-outline'}
                    size={responsiveFontSize(2.2)}
                    color={liked ? Colors.highlight : Colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.countText,
                      liked && { color: Colors.highlight },
                    ]}
                  >
                    {voteCount}
                  </Text>
                </Pressable>
                <View style={styles.iconGroup}>
                  <Lucide
                    name="message-square"
                    size={responsiveFontSize(2.2)}
                    color={Colors.textSecondary}
                  />
                  <Text style={styles.countText}>
                    {data.commentsCounts || 0}
                  </Text>
                </View>
              </View>
              <View style={styles.authorSection}>
                <Text style={styles.authorText}>by {data.authorName}</Text>
                {isAuthor && (
                  <Pressable
                    onPress={handleEditPost}
                    style={styles.editIconBtn}
                  >
                    <Lucide
                      name="pencil"
                      size={responsiveFontSize(1.8)}
                      color={Colors.highlight}
                    />
                  </Pressable>
                )}
              </View>
            </View>
            <View style={[styles.inputWrapper]}>
              <TextInput
                style={styles.input}
                placeholder="Write a comment..."
                placeholderTextColor={Colors.textSecondary}
                value={commentText}
                onChangeText={setCommentText}
                multiline
              />
              <Pressable
                onPress={handleSendComment}
                disabled={mutation.isPending}
                style={styles.sendBtn}
              >
                {mutation.isPending ? (
                  <ActivityIndicator size={'small'} color={Colors.highlight} />
                ) : (
                  <Lucide
                    name="send"
                    size={responsiveFontSize(2.5)}
                    color={Colors.highlight}
                  />
                )}
              </Pressable>
            </View>
            <Text style={styles.commentLabel}>Comments</Text>
          </View>
        }
        ListEmptyComponent={
          commentStatus === 'pending' ? (
            <SmallLoadingScreen />
          ) : (
            <SmallEmptyListScreen />
          )
        }
      />
    </KeyboardAvoidingView>
  );
};

export default SingleCommunityPostScreen;

const styles = StyleSheet.create({
  listContainer: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: responsiveFontSize(2.5),
    gap: responsiveFontSize(1),
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(2.2),
    color: Colors.textPrimary,
  },
  description: {
    fontFamily: Fonts.semibold,
    fontSize: responsiveFontSize(1.5),
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: responsiveFontSize(1.5),
  },
  interactionRow: {
    flexDirection: 'row',
    gap: responsiveFontSize(2.5),
    alignItems: 'center',
  },
  iconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveFontSize(0.8),
  },
  countText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.4),
    color: Colors.highlight,
    opacity: 0.6,
  },
  authorText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.2),
    color: Colors.highlight,
    opacity: 0.4,
  },
  commentLabel: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.8),
    color: Colors.highlight,
    marginTop: responsiveFontSize(3),
    marginBottom: responsiveFontSize(1),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontFamily: Fonts.medium,
    maxHeight: 100,
  },
  sendBtn: { marginLeft: 10, padding: 5 },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveFontSize(1),
  },
  editIconBtn: {
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 5,
  },
});
