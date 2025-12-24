import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import { useForm } from 'react-hook-form';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import BackButton from '../../../components/back-button';
import { Colors, Fonts } from '../../../themes';
import InputBox from '../../../components/input-box';
import Lucide from '@react-native-vector-icons/lucide';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CreateCommunityPost } from '../../../services/community-post';
import { NavigationProp } from '../../../types/navigation-types';

const CreateCommunityPostScreen = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useSelector((state: RootState) => state.user);
  const { communityId } = (route.params as { communityId: string }) || {};

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const onSubmit = async (data: { title: string; description: string }) => {
    if (!user?.uid || !communityId) return;

    try {
      await CreateCommunityPost({
        communityId: communityId,
        userId: user.uid,
        authorName: user.displayName || 'Anonymous',
        title: data.title,
        description: data.description,
        upVotes: 0,
        commentsCounts: 0,
      });
      navigation.goBack();
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: responsiveFontSize(2) + insets.top },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <BackButton />

      {/* Header Section */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + responsiveFontSize(10) },
        ]}
      >
        <View style={styles.headerTextStack}>
          <Text style={styles.labelSub}>Contribute</Text>
          <Text style={styles.title}>Share Your Thoughts</Text>
          <View style={styles.accentBar} />
        </View>
      </View>

      {/* Form Section */}
      <View style={styles.formSlab}>
        <InputBox
          name="title"
          control={control}
          placeholder="Post Title"
          rules={{
            required: 'A title is needed to grab attention.',
            maxLength: { value: 100, message: 'Keep the title concise.' },
          }}
          error={errors.title}
        />

        <InputBox
          name="description"
          control={control}
          placeholder="What's on your mind?"
          rules={{
            required: 'Content is required for a post.',
            minLength: {
              value: 5,
              message: 'Tell us a bit more.',
            },
          }}
          multiline
          error={errors.description}
        />

        <View style={styles.infoSlab}>
          <Lucide
            name="info"
            size={responsiveFontSize(4)}
            color={Colors.highlight}
          />
          <Text style={styles.infoText}>
            Your post will be visible to all members of this community
            immediately.
          </Text>
        </View>
      </View>

      {/* Submit Button */}
      <Pressable
        style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        <Text style={styles.submitText}>
          {isSubmitting ? 'POSTING...' : 'PUBLISH POST'}
        </Text>
      </Pressable>
    </ScrollView>
  );
};

export default CreateCommunityPostScreen;

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: responsiveHeight(5),
  },
  header: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(6),
  },
  headerTextStack: {
    flex: 1,
  },
  labelSub: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.5),
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: Colors.highlight,
    opacity: 0.5,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(3.2),
    color: Colors.highlight,
    marginTop: responsiveFontSize(0.7),
  },
  accentBar: {
    height: 4,
    width: responsiveFontSize(10),
    backgroundColor: Colors.highlight,
    marginTop: responsiveFontSize(0.7),
  },
  formSlab: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: responsiveFontSize(2),
    gap: responsiveHeight(1),
  },
  infoSlab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveFontSize(2),
    paddingHorizontal: responsiveFontSize(1),
    marginVertical: responsiveFontSize(2),
  },
  infoText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.5),
    color: Colors.highlight,
    opacity: 0.5,
    flex: 1,
    lineHeight: 18,
  },
  submitBtn: {
    backgroundColor: Colors.highlight,
    flexDirection: 'row',
    height: responsiveHeight(7.5),
    borderRadius: responsiveFontSize(10),
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(70),
    marginHorizontal: 'auto',
    marginTop: responsiveHeight(2),
  },
  submitText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.background,
    letterSpacing: 1,
  },
});
