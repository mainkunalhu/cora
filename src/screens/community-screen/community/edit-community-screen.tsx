import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store/store';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useQuery } from '@tanstack/react-query';
import { getCommunityInfo, UpdateCommunity } from '../../../services/community';
import BackButton from '../../../components/back-button';
import { FullErrorScreen } from '../../../components/error-screens';
import { FullLoadingScreen } from '../../../components/loading-screens';
import HeaderCard from '../../../components/ui/header-card';
import { useForm } from 'react-hook-form';
import InputBox from '../../../components/input-box';
import { Colors, Fonts } from '../../../themes';

const EditCommunitScreen = () => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { user } = useSelector((state: RootState) => state.user);
  const { id } = (route.params as { id: string }) || { id: null };

  const { data, status } = useQuery({
    queryKey: ['community', id],
    queryFn: () => getCommunityInfo(id),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: data?.name,
      description: data?.description,
    },
  });

  const onSubmit = async ({
    description,
    name,
  }: {
    name?: string;
    description?: string;
  }) => {
    if (user?.uid) {
      await UpdateCommunity(id, {
        description,
        name,
      });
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
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: responsiveFontSize(6) + insets.top },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <BackButton />
        <HeaderCard subTitle="Edit Community" title={data.name} />
        <View style={styles.formSlab}>
          <InputBox
            name="name"
            control={control}
            placeholder="Community Name"
            rules={{ required: 'A name is required to establish identity.' }}
            error={errors.name}
          />

          <InputBox
            name="description"
            control={control}
            placeholder="Core Mission / Description"
            rules={{
              required: 'Briefly describe your purpose.',
              minLength: {
                value: 10,
                message: 'Make it a bit more descriptive.',
              },
            }}
            error={errors.description}
          />
        </View>
        <Pressable
          style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          <Text style={styles.submitText}>
            {isSubmitting ? 'UPDATING...' : 'UPDATE COMMUNITY'}
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <>
      <BackButton />
      <FullErrorScreen />
    </>
  );
};

export default EditCommunitScreen;

const styles = StyleSheet.create({
  scrollContent: {
    flex: 1,
  },
  formSlab: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: responsiveFontSize(2),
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
  },
  submitText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.background,
    letterSpacing: 1,
  },
});
