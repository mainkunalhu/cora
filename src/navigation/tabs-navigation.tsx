import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/tabs-screen/home-screen';
import CommunityScreen from '../screens/community-screen/community/community-screen';
import NotificationScreen from '../screens/notification-screens/notification';
import ChatScreen from '../screens/chats-screens/main-screen/main-screen';
import CustomBottomTab from './custom-bottam-tab/custom-bottom-tab';
import ProfileScreen from '../screens/profile-screens/profile-screen';

const Tab = createBottomTabNavigator();

export default function TabScreens() {
  return (
    <Tab.Navigator
      initialRouteName="home"
      screenOptions={{ headerShown: false, animation: 'shift' }}
      tabBar={props => <CustomBottomTab {...props} />}
    >
      <Tab.Screen name="home" component={HomeScreen} />
      <Tab.Screen name="chat" component={ChatScreen} />
      <Tab.Screen name="community" component={CommunityScreen} />
      <Tab.Screen name="notification" component={NotificationScreen} />
      <Tab.Screen name="profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
