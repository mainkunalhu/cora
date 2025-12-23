import { Dimensions, Pressable, StyleSheet, Text } from 'react-native';
import React from 'react';
import { CommunityType } from '../../types/communtiy';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../themes';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types/navigation-types';

const { width } = Dimensions.get('screen');

const SingleCommunityCard = ({ item }: { item: CommunityType }) => {
  const navigation = useNavigation<NavigationProp>();
  const handlePress = () => {
    navigation.navigate('single-community', {
      id: item.id,
    });
  };
  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={styles.stats}>Total Members {item.members.length}</Text>
    </Pressable>
  );
};

export default SingleCommunityCard;

const styles = StyleSheet.create({
  container: {
    width: width * 0.9,
    paddingVertical: responsiveFontSize(1.5),
    marginHorizontal: 'auto',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: responsiveFontSize(0.8),
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(2),
    color: Colors.textPrimary,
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
});
