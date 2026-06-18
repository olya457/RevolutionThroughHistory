import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {visualAssets} from '../data/visualRegistry';

type Props = {
  onDone: () => void;
};

export function SplashScreen({onDone}: Props) {
  const progressValue = useRef(new Animated.Value(0)).current;
  const glowValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressValue, {
      toValue: 1,
      duration: 5000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progressValue]);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowValue, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(glowValue, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [glowValue]);

  useEffect(() => {
    const timer = setTimeout(onDone, 5000);
    return () => clearTimeout(timer);
  }, [onDone]);

  const progressStyle = {
    transform: [
      {
        scaleX: progressValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0.03, 1],
        }),
      },
    ],
  };
  const glowStyle = {
    opacity: glowValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0.24, 0.58],
    }),
  };

  return (
    <View style={styles.root}>
      <Image
        source={visualAssets.launchCanvas}
        resizeMode="cover"
        style={styles.backgroundImage}
      />
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} />
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#101316',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(47, 184, 165, 0.16)',
  },
  progressTrack: {
    position: 'absolute',
    left: 34,
    right: 34,
    bottom: Platform.OS === 'android' ? 48 : 42,
    height: 5,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: 'rgba(247, 244, 234, 0.24)',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#f2b84b',
    transformOrigin: 'left',
  },
});
