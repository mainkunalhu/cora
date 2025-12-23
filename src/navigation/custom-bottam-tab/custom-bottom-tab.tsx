import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Colors, Fonts } from '../../themes';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Lucide, LucideIconName } from '@react-native-vector-icons/lucide';

const { width } = Dimensions.get('screen');

const icons: Record<string, LucideIconName> = {
  home: 'house',
  chat: 'message-circle-more',
  community: 'globe',
  notification: 'bell',
  profile: 'user',
};

const CustomBottomTab = ({ state, navigation }: BottomTabBarProps) => {
  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable key={route.key} onPress={onPress} style={styles.box}>
            <Lucide
              name={icons[route.name]}
              size={responsiveFontSize(3.2)}
              color={isFocused ? Colors.textPrimary : Colors.textDisabled}
            />
            <Text
              style={[
                styles.name,
                {
                  color: isFocused ? Colors.textPrimary : Colors.textDisabled,
                },
              ]}
            >
              {route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default CustomBottomTab;

const styles = StyleSheet.create({
  container: {
    width,
    flexDirection: 'row',
    backgroundColor: Colors.background,
    height: responsiveFontSize(9),
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: responsiveFontSize(1),
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: responsiveFontSize(0.5),
  },
  name: {
    textTransform: 'capitalize',
    fontSize: responsiveFontSize(1.2),
    fontFamily: Fonts.bold,
  },
});
