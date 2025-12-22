import React, { useEffect } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  withTiming,
  withRepeat,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  cancelAnimation,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '../themes';

const { width, height } = Dimensions.get('window');

const AnimatedPath = Animated.createAnimatedComponent(Path);

const WavyBackgroundEffect = () => {
  const translateY = useSharedValue(height);
  const waveOffset = useSharedValue(0);

  useEffect(() => {
    translateY.value = withTiming(0, {
      duration: 3000,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    waveOffset.value = withRepeat(
      withTiming(width, { duration: 1800, easing: Easing.linear }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(waveOffset);
    };
  }, [translateY, waveOffset]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedPathProps = useAnimatedProps(() => ({
    transform: [{ translateX: -waveOffset.value }],
  }));

  const wavePath = `M0 25 Q ${width / 4} 0, ${width / 2} 25 T ${width} 25 T ${
    width * 1.5
  } 25 T ${width * 2} 25 V ${height + 100} H 0 Z`;

  return (
    <Animated.View style={[styles.waveContainer, animatedContainerStyle]}>
      <Svg
        width={width * 2}
        height={height + 100}
        viewBox={`0 0 ${width * 2} ${height + 100}`}
      >
        <AnimatedPath
          d={wavePath}
          fill={Colors.accent}
          animatedProps={animatedPathProps}
        />
      </Svg>
    </Animated.View>
  );
};

export default WavyBackgroundEffect;

const styles = StyleSheet.create({
  waveContainer: {
    position: 'absolute',
    width: width,
    height: height,
    bottom: 0,
    left: 0,
  },
});
