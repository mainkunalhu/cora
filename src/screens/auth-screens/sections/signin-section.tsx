import React from 'react';
import { Pressable, StyleSheet, Text, View, Alert } from 'react-native';
import { useForm } from 'react-hook-form';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
} from '@react-native-firebase/auth';

import InputBox from '../../../components/input-box';
import { Colors, Fonts } from '../../../themes';
import { storeUserSession } from '../../../utils/auth-storage';
import { loginSuccess } from '../../../store/reducers/user';
import { NavigationProp } from '../../../types/navigation-types';
import { UserType } from '../../../types/users';
import { CreateUser } from '../../../services/users';

type SignUpFormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const SignInSection = ({
  handleLoading,
}: {
  handleLoading: (state: boolean) => void;
}) => {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpFormData>();

  const pwd = watch('password');
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();

  const onSignUp = async (data: SignUpFormData) => {
    handleLoading(true);
    try {
      const response = await createUserWithEmailAndPassword(
        getAuth(),
        data.email,
        data.password,
      );

      if (response.user) {
        await updateProfile(response.user, {
          displayName: data.fullName,
        });

        const userData = {
          uid: response.user.uid,
          email: response.user.email,
          displayName: data.fullName,
          name: data.email.split('@')[0],
          photoURL: response.user.photoURL,
        };

        const newUser: UserType = {
          id: response.user.uid,
          name: data.fullName,
          email: data.email,
          profileImg: '',
          communityPosts: [],
          communitys: [],
          createdCommunity: [],
          following: [],
          points: 0,
          followingCounts: 0,
          followersCounts: 0,
        };
        await CreateUser(newUser);
        await storeUserSession(userData);
        dispatch(loginSuccess(userData));
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'tabs' }],
          }),
        );
      }
    } catch (error: any) {
      console.error(error);
      let msg = 'Could not create account.';
      if (error.code === 'auth/email-already-in-use')
        msg = 'Email is already registered.';
      Alert.alert('Sign Up Error', msg);
    } finally {
      handleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <InputBox
        name="fullName"
        placeholder="Full Name"
        control={control}
        rules={{ required: 'Full name is required' }}
        error={errors.fullName}
      />

      <InputBox
        name="email"
        placeholder="Email Address"
        control={control}
        rules={{
          required: 'Email is required',
          pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' },
        }}
        error={errors.email}
      />

      <InputBox
        name="password"
        placeholder="Password"
        control={control}
        secureTextEntry
        rules={{
          required: 'Password is required',
          minLength: { value: 6, message: 'Min 6 characters' },
        }}
        error={errors.password}
      />

      <InputBox
        name="confirmPassword"
        placeholder="Confirm Password"
        control={control}
        secureTextEntry
        rules={{
          required: 'Please confirm password',
          validate: (val: string) => val === pwd || 'Passwords do not match',
        }}
        error={errors.confirmPassword}
      />

      <Pressable
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleSubmit(onSignUp)}
      >
        <Text style={styles.submitButtonText}>Create Account</Text>
      </Pressable>

      <Text style={styles.termsText}>
        By signing up, you agree to our{' '}
        <Text style={styles.linkText}>Terms</Text> &{' '}
        <Text style={styles.linkText}>Privacy Policy</Text>
      </Text>
    </View>
  );
};

export default SignInSection;

const styles = StyleSheet.create({
  container: {
    gap: responsiveFontSize(0.5),
  },
  submitButton: {
    backgroundColor: Colors.accent, // Chiffon Yellow
    paddingVertical: responsiveFontSize(2),
    borderRadius: 14,
    alignItems: 'center',
    marginTop: responsiveFontSize(2),

    // Soft Floating Shadow
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(2),
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  termsText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.4),
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: responsiveFontSize(2),
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  linkText: {
    color: Colors.textPrimary,
    fontFamily: Fonts.bold,
  },
});
