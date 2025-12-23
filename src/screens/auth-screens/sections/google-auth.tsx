import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../../themes';
import { GOOGLE_LOGIN_WEB_TOKEN } from '@env';
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithCredential,
} from '@react-native-firebase/auth';
import { useDispatch } from 'react-redux';
import { storeUserSession } from '../../../utils/auth-storage';
import { loginSuccess } from '../../../store/reducers/user';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../types/navigation-types';
import { CreateUser, getUserInfo } from '../../../services/users';
import { UserType } from '../../../types/users';

const GoogleLoginSection = ({
  handleLoading,
}: {
  handleLoading: (state: boolean) => void;
}) => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();

  const handlePress = async () => {
    handleLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      if (isSuccessResponse(response)) {
        const userToken = response.data.idToken;
        if (userToken) {
          const googleCredential = GoogleAuthProvider.credential(userToken);
          const { user: userInfo } = await signInWithCredential(
            getAuth(),
            googleCredential,
          );

          if (userInfo) {
            const userData = {
              uid: userInfo.uid,
              email: userInfo.email,
              displayName: userInfo.displayName,
              photoURL: userInfo.photoURL,
              name: userInfo.displayName
                ? userInfo.displayName
                : userInfo.email?.split('@')[0] || '',
            };

            await storeUserSession(userData);

            const userToCreate: UserType = {
              id: userInfo.uid,
              name:
                userInfo.displayName || userInfo.email?.split('@')[0] || 'User',
              email: userInfo.email || '',
              profileImg: userInfo.photoURL || '',
              communityPosts: [],
              communitys: [],
              createdCommunity: [],
              points: 0,
              followingCounts: 0,
              followersCounts: 0,
              following: [],
            };

            const existingUser = await getUserInfo(userInfo.uid);

            if (!existingUser) {
              await CreateUser(userToCreate);
            }

            dispatch(loginSuccess(userData));
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'tabs' }],
              }),
            );
          }
        }
      }
    } catch (error) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            break;
          default:
        }
      } else {
      }
    }
    handleLoading(false);
  };

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_LOGIN_WEB_TOKEN,
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable style={styles.googleButton} onPress={handlePress}>
        <FastImage
          source={require('../../../assets/img/googlelogo.png')}
          style={styles.logoSmall}
          resizeMode={FastImage.resizeMode.contain}
        />
        <Text style={styles.googleButtonText}>Continue with Google</Text>
      </Pressable>
    </View>
  );
};

export default GoogleLoginSection;

const styles = StyleSheet.create({
  container: {
    marginTop: responsiveFontSize(3),
    marginBottom: responsiveFontSize(2),
    width: '100%',
  },
  // Divider Styles
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveFontSize(3),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  dividerText: {
    marginHorizontal: responsiveFontSize(2),
    color: Colors.textSecondary,
    fontFamily: Fonts.semibold,
    fontSize: responsiveFontSize(1.6),
  },

  googleButton: {
    backgroundColor: Colors.background,
    borderColor: Colors.highlight,
    borderWidth: 1,

    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: responsiveFontSize(1.5),

    paddingVertical: responsiveFontSize(1.8),
    borderRadius: responsiveFontSize(1),

    shadowColor: Colors.highlight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  logoSmall: {
    width: responsiveFontSize(2.5),
    height: responsiveFontSize(2.5),
  },
  googleButtonText: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.8),
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
});
