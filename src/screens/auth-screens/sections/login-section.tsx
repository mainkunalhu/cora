import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import {
  getAuth,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import InputBox from '../../../components/input-box';
import { Colors, Fonts } from '../../../themes';
import { storeUserSession } from '../../../utils/auth-storage';
import { loginSuccess } from '../../../store/reducers/user';
import { NavigationProp } from '../../../types/navigation-types';

type LoginFormData = {
  email: string;
  password: string;
};

const LoginFormSection = ({
  handleLoading,
}: {
  handleLoading: (state: boolean) => void;
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();

  const onLogin = async (data: LoginFormData) => {
    handleLoading(true);
    try {
      const response = await signInWithEmailAndPassword(
        getAuth(),
        data.email,
        data.password,
      );

      if (response.user) {
        const emailUserName = response.user.email?.split('@')[0] || 'user';

        const userData = {
          uid: response.user.uid,
          email: response.user.email,
          displayName: response.user.displayName || emailUserName,
          name: data.email.split('@')[0],
          photoURL: response.user.photoURL,
        };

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
    } finally {
      handleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <InputBox
        name="email"
        placeholder="Email Address"
        control={control}
        rules={{
          required: 'Email is required',
          pattern: {
            value: /\S+@\S+\.\S+/,
            message: 'Please enter a valid email',
          },
        }}
        error={errors.email}
      />

      <View style={styles.passwordWrapper}>
        <InputBox
          name="password"
          placeholder="Password"
          control={control}
          secureTextEntry
          rules={{ required: 'Password is required' }}
          error={errors.password}
        />
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleSubmit(onLogin)}
      >
        <Text style={styles.submitButtonText}>Sign In</Text>
      </Pressable>
    </View>
  );
};

export default LoginFormSection;

const styles = StyleSheet.create({
  container: {
    gap: responsiveFontSize(1),
  },
  passwordWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  forgotPassword: {
    position: 'absolute',
    right: 15,
    top: 15,
    zIndex: 10,
  },
  forgotText: {
    fontFamily: Fonts.medium,
    fontSize: responsiveFontSize(1.6),
    color: Colors.textSecondary,
  },
  submitButton: {
    backgroundColor: Colors.accent,
    paddingVertical: responsiveFontSize(2),
    borderRadius: 14,
    alignItems: 'center',
    marginTop: responsiveFontSize(2),

    // Premium soft shadow
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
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
});
