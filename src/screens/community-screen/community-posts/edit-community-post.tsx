import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store/store';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCommunityPostInfo,
  UpdateCommunityPost,
} from '../../../services/community-post';
import BackButton from '../../../components/back-button';
import { FullErrorScreen } from '../../../components/error-screens';
import { FullLoadingScreen } from '../../../components/loading-screens';
import HeaderCard from '../../../components/ui/header-card';
import { useForm } from 'react-hook-form';
import InputBox from '../../../components/input-box';
import { Colors, Fonts } from '../../../themes';
import Lucide from '@react-native-vector-icons/lucide';

const EditCommunityPost = () => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { user } = useSelector((state: RootState) => state.user);
  const { id } = (route.params as { id: string }) || { id: null };

  const { data, status } = useQuery({
    queryKey: ['single-post', id],
    queryFn: () => getCommunityPostInfo(id),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
    },
  });

  useEffect(() => {
    if (data) {
      reset({
        title: data.title,
        description: data.description,
      });
    }
  }, [data, reset]);

  const onSubmit = async ({
    description,
    title,
  }: {
    title: string;
    description: string;
  }) => {
    if (user?.uid && id) {
      await UpdateCommunityPost(id, {
        description,
        title,
      });

      queryClient.invalidateQueries({ queryKey: ['single-post', id] });
      navigation.goBack();
    }
  };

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
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: responsiveFontSize(6) + insets.top },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <BackButton />
          <HeaderCard subTitle="Edit Post" title="Refine Thought" />

          <View style={styles.formSlab}>
            <InputBox
              name="title"
              control={control}
              placeholder="Post Title"
              rules={{ required: 'Title is required for clarity.' }}
              error={errors.title}
            />

            <InputBox
              name="description"
              control={control}
              placeholder="Explain your idea..."
              rules={{
                required: 'Content is required.',
                minLength: {
                  value: 10,
                  message: 'Provide a bit more detail.',
                },
              }}
              error={errors.description}
              multiline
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

          <Pressable
            style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            <Text style={styles.submitText}>
              {isSubmitting ? 'SAVING...' : 'UPDATE POST'}
            </Text>
          </Pressable>
        </ScrollView>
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

export default EditCommunityPost;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: responsiveHeight(5),
  },
  formSlab: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    padding: responsiveFontSize(2),
    marginVertical: responsiveHeight(2),
    // gap: responsiveHeight(1),
  },
  submitBtn: {
    backgroundColor: Colors.highlight,
    height: responsiveHeight(7),
    borderRadius: responsiveFontSize(10),
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(80),
    alignSelf: 'center',
  },
  submitText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.background,
    letterSpacing: 1,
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
});
