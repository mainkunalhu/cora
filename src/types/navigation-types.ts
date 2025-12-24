import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  auth: undefined;
  tabs: undefined;
  ['create-community']: undefined;
  ['single-community']: {
    id: string;
  };
  ['edit-community']: {
    id: string;
  };
  ['create-community-post']: {
    communityId: string;
  };
  ['single-community-post']: {
    id: string;
  };
  ['edit-community-post']: {
    id: string;
  };
  ['edit-community-post']: {
    id: string;
  };
  ['user-profile-screen']: {
    id: string;
  };
  ['single-chat']: {
    userName: string;
    userId: string;
  };
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
