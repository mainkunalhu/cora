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
import { useNavigation } from '@react-navigation/native';
import { CreateCommunity } from '../../../services/community';

const CreateCommunityScreen = () => {
  const insets = useSafeAreaInsets();
  const { user } = useSelector((state: RootState) => state.user);
  const navigation = useNavigation();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit = async ({
    description,
    name,
  }: {
    name: string;
    description: string;
  }) => {
    if (user?.uid) {
      await CreateCommunity({
        authorId: user.uid,
        communityJoinedCount: 1,
        description,
        name,
        members: [user.uid],
        id: '',
      });
      navigation.goBack();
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
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + responsiveFontSize(10) },
        ]}
      >
        <View style={styles.headerTextStack}>
          <Text style={styles.labelSub}>Foundations</Text>
          <Text style={styles.title}>Establish Community</Text>
          <View style={styles.accentBar} />
        </View>
      </View>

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

        <View style={styles.infoSlab}>
          <Lucide
            name="info"
            size={responsiveFontSize(4)}
            color={Colors.highlight}
          />
          <Text style={styles.infoText}>
            As the founder, you will be the first member and automatically
            granted administrative access.
          </Text>
        </View>
      </View>

      <Pressable
        style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        <Text style={styles.submitText}>
          {isSubmitting ? 'ESTABLISHING...' : 'LAUNCH COMMUNITY'}
        </Text>
      </Pressable>
    </ScrollView>
  );
};

export default CreateCommunityScreen;

const styles = StyleSheet.create({
  scrollContent: {
    flex: 1,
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
  },
  infoSlab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveFontSize(2),
    paddingHorizontal: responsiveFontSize(1),
    marginVertical: responsiveFontSize(1),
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
  },
  submitText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.background,
    letterSpacing: 1,
  },
});
