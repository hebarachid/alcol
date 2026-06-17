import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Colors, FontSize } from '../../theme';

interface DrinkCupProps {
  fillPercent: number;   // 0–100
  emoji?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const SIZES = {
  sm: { width: 48, height: 72 },
  md: { width: 80, height: 130 },
  lg: { width: 110, height: 175 },
};

export function DrinkCup({
  fillPercent,
  emoji = '🍺',
  size = 'md',
  showLabel = true,
}: DrinkCupProps) {
  const fill = useSharedValue(0);
  const bubble1Y = useSharedValue(0);
  const bubble2Y = useSharedValue(0);
  const bubble3Y = useSharedValue(0);

  const dims = SIZES[size];
  const clamped = Math.min(Math.max(fillPercent, 0), 100);

  useEffect(() => {
    fill.value = withTiming(clamped, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
  }, [clamped]);

  // Bubble animations
  useEffect(() => {
    bubble1Y.value = withRepeat(
      withSequence(
        withTiming(-dims.height * 0.6, { duration: 1800, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 0 })
      ),
      -1
    );
    bubble2Y.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 400 }),
        withTiming(-dims.height * 0.5, { duration: 2200, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 0 })
      ),
      -1
    );
    bubble3Y.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 800 }),
        withTiming(-dims.height * 0.4, { duration: 1500, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 0 })
      ),
      -1
    );
  }, []);

  const liquidStyle = useAnimatedStyle(() => ({
    height: `${fill.value}%`,
  }));

  const foamStyle = useAnimatedStyle(() => ({
    bottom: `${fill.value}%`,
    opacity: fill.value > 5 ? 1 : 0,
  }));

  const b1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: bubble1Y.value }],
    opacity: clamped > 20 ? 0.6 : 0,
  }));
  const b2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: bubble2Y.value }],
    opacity: clamped > 20 ? 0.4 : 0,
  }));
  const b3Style = useAnimatedStyle(() => ({
    transform: [{ translateY: bubble3Y.value }],
    opacity: clamped > 20 ? 0.5 : 0,
  }));

  return (
    <View style={styles.wrapper}>
      {size !== 'sm' && <Text style={styles.emoji}>{emoji}</Text>}

      <View
        style={[
          styles.cup,
          {
            width: dims.width,
            height: dims.height,
          },
        ]}
      >
        {/* Liquid fill */}
        <Animated.View style={[styles.liquid, liquidStyle]} />

        {/* Foam head */}
        <Animated.View style={[styles.foam, foamStyle, { width: dims.width - 4 }]} />

        {/* Bubbles */}
        <Animated.View style={[styles.bubble, { left: '20%', bottom: `${clamped * 0.3}%` }, b1Style]} />
        <Animated.View style={[styles.bubble, styles.bubbleMd, { left: '55%', bottom: `${clamped * 0.2}%` }, b2Style]} />
        <Animated.View style={[styles.bubble, { left: '75%', bottom: `${clamped * 0.25}%` }, b3Style]} />

        {/* Percentage label */}
        {showLabel && (
          <View style={styles.labelContainer}>
            <Text style={[styles.label, { fontSize: size === 'lg' ? 16 : 12 }]}>
              {Math.round(clamped)}%
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 32,
  },
  cup: {
    backgroundColor: Colors.surfaceUp,
    borderRadius: 8,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  liquid: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.teal,
    opacity: 0.8,
  },
  foam: {
    position: 'absolute',
    height: 10,
    left: 2,
    backgroundColor: 'rgba(245,236,215,0.3)',
    borderRadius: 10,
  },
  bubble: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 99,
    backgroundColor: Colors.teal,
    opacity: 0.6,
  },
  bubbleMd: {
    width: 7,
    height: 7,
  },
  labelContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: Colors.white,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
