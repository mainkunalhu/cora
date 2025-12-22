import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  auth: undefined;
  tabs: undefined;
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
