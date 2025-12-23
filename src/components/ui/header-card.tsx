import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Colors, Fonts } from '../../themes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HeaderCard = ({
  subTitle,
  title,
}: {
  subTitle: string;
  title: string;
}) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + responsiveFontSize(4) },
      ]}
    >
      <View style={styles.headerTextStack}>
        <Text style={styles.labelSub}>{subTitle}</Text>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.accentBar} />
      </View>
    </View>
  );
};

export default HeaderCard;

const styles = StyleSheet.create({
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
});
