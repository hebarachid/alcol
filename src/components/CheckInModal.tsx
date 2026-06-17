import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { NearbyBar } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

interface CheckInModalProps {
  bar: NearbyBar;
  visible: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function CheckInModal({
  bar,
  visible,
  isLoading = false,
  onConfirm,
  onDismiss,
}: CheckInModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          {/* Location pill */}
          <View style={styles.locationPill}>
            <Text style={styles.locationDot}>📍</Text>
            <Text style={styles.locationText}>YOU'VE ARRIVED</Text>
          </View>

          {/* Bar info */}
          <Text style={styles.barName}>{bar.name}</Text>

          <View style={styles.metaRow}>
            {bar.rating && (
              <View style={styles.metaChip}>
                <Text style={styles.metaText}>⭐ {bar.rating}</Text>
              </View>
            )}
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>
                📍 {Math.round(bar.distance_meters)}m away
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>{bar.address.split(',')[0]}</Text>
            </View>
          </View>

          {/* Bar photo */}
          {bar.photo_url ? (
            <Image source={{ uri: bar.photo_url }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoIcon}>🍺</Text>
            </View>
          )}

          <Text style={styles.question}>Checking in tonight?</Text>

          {/* CTAs */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.dismissBtn} onPress={onDismiss}>
              <Text style={styles.dismissText}>Not tonight</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, isLoading && styles.btnDisabled]}
              onPress={onConfirm}
              disabled={isLoading}
            >
              <Text style={styles.confirmText}>
                {isLoading ? 'Checking in…' : '🍻 Let\'s Go'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.xxl,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  locationDot: { fontSize: 14 },
  locationText: {
    fontSize: FontSize.sm,
    color: Colors.teal,
    letterSpacing: 2,
    fontWeight: '600',
  },
  barName: {
    fontSize: 34,
    fontFamily: 'BebasNeue_400Regular',
    color: Colors.cream,
    letterSpacing: 1,
    marginBottom: Spacing.md,
    lineHeight: 38,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: Spacing.lg,
  },
  metaChip: {
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metaText: {
    color: Colors.muted,
    fontSize: FontSize.sm,
  },
  photo: {
    width: '100%',
    height: 140,
    borderRadius: Radius.lg,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.surfaceUp,
  },
  photoPlaceholder: {
    width: '100%',
    height: 100,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  photoIcon: { fontSize: 40 },
  question: {
    color: Colors.cream,
    fontSize: FontSize.lg,
    marginBottom: Spacing.xxl,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  dismissBtn: {
    flex: 1,
    padding: Spacing.lg,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  dismissText: {
    color: Colors.muted,
    fontSize: FontSize.base,
    fontWeight: '500',
  },
  confirmBtn: {
    flex: 2,
    padding: Spacing.lg,
    backgroundColor: Colors.teal,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  confirmText: {
    color: Colors.bg,
    fontSize: FontSize.base,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
