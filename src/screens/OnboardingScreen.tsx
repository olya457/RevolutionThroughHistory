import React, {useState} from 'react';
import {
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {launchSlides} from '../data/launchSlides';
import {colors, radii} from '../theme';
import {PrimaryButton} from '../components/PrimaryButton';

type Props = {
  onComplete: () => void;
};

export function OnboardingScreen({onComplete}: Props) {
  const [index, setIndex] = useState(0);
  const slide = launchSlides[index];
  const last = index === launchSlides.length - 1;

  function next() {
    if (last) {
      onComplete();
      return;
    }

    setIndex(value => value + 1);
  }

  return (
    <ImageBackground
      source={slide.image}
      resizeMode="stretch"
      style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <View style={styles.shade} />
      <Pressable onPress={onComplete} style={styles.skip}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>
      <FadeInView key={slide.id} style={styles.content}>
        <Text style={styles.eyebrow}>
          {index + 1}/{launchSlides.length}
        </Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.text}>{slide.text}</Text>
        <View style={styles.progress}>
          {launchSlides.map((item, slideIndex) => (
            <View
              key={item.id}
              style={[
                styles.progressItem,
                slideIndex <= index && styles.progressActive,
              ]}
            />
          ))}
        </View>
        <PrimaryButton
          title={last ? 'Start Exploring' : 'Continue'}
          onPress={next}
          style={styles.button}
        />
      </FadeInView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'flex-end',
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 4, 19, 0.26)',
  },
  content: {
    paddingHorizontal: 28,
    paddingBottom: 28,
    gap: 18,
  },
  skip: {
    position: 'absolute',
    right: 22,
    top: 52,
    minHeight: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(247, 244, 234, 0.34)',
    backgroundColor: 'rgba(16, 19, 22, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    zIndex: 2,
  },
  skipText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
  },
  eyebrow: {
    color: colors.primaryStrong,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '800',
  },
  text: {
    color: '#d6d7ef',
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 360,
  },
  progress: {
    height: 5,
    flexDirection: 'row',
    gap: 6,
  },
  progressItem: {
    flex: 1,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(155, 164, 207, 0.25)',
  },
  progressActive: {
    backgroundColor: colors.primary,
  },
  button: {
    marginTop: 4,
  },
});
