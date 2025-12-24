import React, { useCallback } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  TabView,
  SceneMap,
  TabBar,
  SceneRendererProps,
  NavigationState,
} from 'react-native-tab-view';
import {
  responsiveFontSize,
  responsiveHeight,
} from 'react-native-responsive-dimensions';
import PostsTabs from './sections/post';
import CommunityTabs from './sections/community';
import { Colors, Fonts } from '../../../themes';

type Route = {
  key: string;
  title: string;
};

const routes: Route[] = [
  { key: 'first', title: 'Post' },
  { key: 'second', title: 'Community' },
];

const UsersTabsContainer = ({ userId }: { userId: string }) => {
  const layout = useWindowDimensions();
  const [index, setIndex] = React.useState(0);

  const renderScene = SceneMap({
    first: useCallback(() => <PostsTabs id={userId} />, [userId]),
    second: useCallback(() => <CommunityTabs id={userId} />, [userId]),
  });

  const renderCustomTabBar = (
    props: SceneRendererProps & { navigationState: NavigationState<Route> },
  ) => (
    <TabBar
      {...props}
      indicatorStyle={styles.indicator}
      style={styles.tabBar}
      activeColor={Colors.highlight}
      inactiveColor={Colors.border}
      tabStyle={styles.label}
      pressColor={'transparent'}
    />
  );

  return (
    <TabView
      navigationState={{ index, routes }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      initialLayout={{ width: layout.width, height: responsiveHeight(50) }}
      renderTabBar={renderCustomTabBar}
      style={styles.tabView}
    />
  );
};

export default UsersTabsContainer;

const styles = StyleSheet.create({
  tabView: {
    backgroundColor: Colors.background,
    // flex: 1,
  },
  tabBar: {
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginHorizontal: responsiveFontSize(2.4),
  },
  indicator: {
    backgroundColor: Colors.highlight,
    height: 3,
    borderRadius: 10,
    width: '50%',
  },
  label: {
    fontFamily: Fonts.bold,
    fontSize: responsiveFontSize(1.8),
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    paddingVertical: responsiveFontSize(1.5),
    textAlign: 'center',
  },
});
