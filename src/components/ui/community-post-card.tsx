import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import { CommunityPostType } from '../../types/community-post';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../themes';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import Lucide from '@react-native-vector-icons/lucide';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import {
  DownVoteCommunityPost,
  UpVoteCommunityPost,
} from '../../services/community-post';

const { width } = Dimensions.get('screen');

const CommunityPostCard = ({ item }: { item: CommunityPostType }) => {
  const user = useSelector((state: RootState) => state.user.user);

  const initialLikedState =
    item.upVotesCandidates?.includes(user?.uid || '') || false;

  const [liked, setLiked] = useState(initialLikedState);
  const [voteCount, setVoteCount] = useState(item.upVotes || 0);

  const handleVote = async () => {
    if (!user?.uid) return;

    const newLikedState = !liked;
    setLiked(newLikedState);
    setVoteCount(prev => (newLikedState ? prev + 1 : prev - 1));

    try {
      if (newLikedState) {
        await UpVoteCommunityPost(item.id, user.uid);
      } else {
        await DownVoteCommunityPost(item.id, user.uid);
      }
    } catch (error) {
      setLiked(!newLikedState);
      setVoteCount(prev => (newLikedState ? prev - 1 : prev + 1));
      console.error('Vote failed:', error);
    }
  };

  return (
    <Pressable
      style={styles.container}
      onPress={() => console.log('Navigate to Post Detail')}
    >
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>

      <Text style={styles.desc} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.footer}>
        <View style={styles.interactionRow}>
          {/* VOTE BUTTON */}
          <Pressable onPress={handleVote} style={styles.iconGroup}>
            <MaterialDesignIcons
              name={liked ? 'star' : 'star-outline'}
              size={responsiveFontSize(2.2)}
              color={liked ? Colors.highlight : Colors.textSecondary}
            />
            <Text
              style={[styles.countText, liked && { color: Colors.highlight }]}
            >
              {voteCount}
            </Text>
          </Pressable>

          {/* COMMENT BUTTON */}
          <Pressable
            onPress={() => console.log('Open Comments')}
            style={styles.iconGroup}
          >
            <Lucide
              name="message-square"
              size={responsiveFontSize(2.2)}
              color={Colors.textSecondary}
            />
            <Text style={styles.countText}>{item.commentsCounts || 0}</Text>
          </Pressable>
        </View>

        {/* AUTHOR NAME / OPTIONAL */}
        <Text style={styles.authorText}>by {item.authorName}</Text>
      </View>
    </Pressable>
  );
};

export default CommunityPostCard;

const styles = StyleSheet.create({
  container: {
    width,
    paddingHorizontal: responsiveFontSize(2.3),
    paddingVertical: responsiveFontSize(2),
    backgroundColor: 'rgba(255,255,255,0.02)', // Subtle background for card
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(2),
    color: Colors.highlight, // Using your highlight color
  },
  desc: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.6),
    color: Colors.highlight,
    opacity: 0.7,
    marginTop: responsiveFontSize(0.5),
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
});
