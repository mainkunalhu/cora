import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/boarding-screens/splash-screen';
import MainAuthScreen from '../screens/auth-screens/auth-screen';
import TabScreens from './tabs-navigation';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { retrieveUserSession } from '../utils/auth-storage';
import { loginSuccess, stopLoading } from '../store/reducers/user';
import CreateCommunityScreen from '../screens/community-screen/community/create-community';
import SingleCommunityScreen from '../screens/community-screen/community/single-community-screen';
import EditCommunitScreen from '../screens/community-screen/community/edit-community-screen';
import CreateCommunityPostScreen from '../screens/community-screen/community-posts/create-community-post';
import SingleCommunityPostScreen from '../screens/community-screen/community-posts/single-community-post-screen';
import EditCommunityPost from '../screens/community-screen/community-posts/edit-community-post';
import UserProfileScreen from '../screens/profile-screens/user-profile-screen';
import ParticularChatScreen from '../screens/chats-screens/particular-screen/particular-screen';

const Stack = createNativeStackNavigator();

export default function RootStack() {
  const dispatch = useDispatch();
  useEffect(() => {
    const loadSession = async () => {
      const savedUser = await retrieveUserSession();

      if (savedUser) {
        dispatch(loginSuccess(savedUser));
      } else {
        dispatch(stopLoading());
      }
    };

    loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Stack.Navigator
      initialRouteName="splash"
      screenOptions={{ headerShown: false, animation: 'ios_from_right' }}
    >
      <Stack.Screen name="splash" component={SplashScreen} />
      <Stack.Screen name="auth" component={MainAuthScreen} />
      <Stack.Screen name="tabs" component={TabScreens} />

      {/* community */}
      <Stack.Screen name="create-community" component={CreateCommunityScreen} />
      <Stack.Screen name="single-community" component={SingleCommunityScreen} />
      <Stack.Screen name="edit-community" component={EditCommunitScreen} />
      <Stack.Screen
        name="create-community-post"
        component={CreateCommunityPostScreen}
      />
      <Stack.Screen
        name="single-community-post"
        component={SingleCommunityPostScreen}
      />
      <Stack.Screen name="edit-community-post" component={EditCommunityPost} />

      {/* user-profile */}
      <Stack.Screen name="user-profile-screen" component={UserProfileScreen} />

      {/* chat screen */}
      <Stack.Screen name="single-chat" component={ParticularChatScreen} />
    </Stack.Navigator>
  );
}
