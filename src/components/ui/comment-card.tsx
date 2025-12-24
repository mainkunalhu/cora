import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../themes';
import { CommentsType } from '../../types/comments';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { UpVoteComment, DownVoteComment } from '../../services/comments';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

const CommentCard = ({ item }: { item: CommentsType }) => {
  const user = useSelector((state: RootState) => state.user.user);
  const [liked, setLiked] = useState(false);
  const [voteCount, setVoteCount] = useState(0);

  useEffect(() => {
    if (item && user?.uid) {
      setLiked(item.upVotesCandidates?.includes(user.uid) || false);
      setVoteCount(item.upVotesCounts || 0);
    }
  }, [item, user?.uid]);

  const handleVote = async () => {
    if (!user?.uid) return;

    const newLikedState = !liked;
    setLiked(newLikedState);
    setVoteCount(prev => (newLikedState ? prev + 1 : prev - 1));

    try {
      if (newLikedState) {
        await UpVoteComment(item.id, user.uid);
      } else {
        await DownVoteComment(item.id, user.uid);
      }
    } catch (error) {
      setLiked(!newLikedState);
      setVoteCount(prev => (newLikedState ? prev - 1 : prev + 1));
      console.error('Comment Vote Error:', error);
    }
  };
  return (
    <View style={cardStyles.container}>
      <View style={cardStyles.header}>
        <Text style={cardStyles.author}>{item.userName}</Text>

        <Pressable onPress={handleVote} style={cardStyles.voteBtn}>
          <MaterialDesignIcons
            name={liked ? 'star' : 'star-outline'}
            size={responsiveFontSize(1.8)}
            color={liked ? Colors.highlight : Colors.textSecondary}
          />
          <Text
            style={[cardStyles.voteCount, liked && { color: Colors.highlight }]}
          >
            {voteCount}
          </Text>
        </Pressable>
      </View>

      <Text style={cardStyles.content}>{item.content}</Text>
    </View>
  );
};

const cardStyles = StyleSheet.create({
  container: {
    paddingHorizontal: responsiveFontSize(2.5),
    paddingVertical: responsiveFontSize(1.5),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  author: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.4),
    color: Colors.textSecondary,
  },
  content: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.7),
    color: Colors.textPrimary,
  },
  voteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  voteCount: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.4),
    color: Colors.textSecondary,
  },
});

export default CommentCard;
