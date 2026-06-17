import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useSessionStore } from '../../store/sessionStore';
import { DrinkCup } from '../../components/DrinkCup';
import { Button } from '../../components/ui';
import { useSessionTimer } from '../../hooks/useSessionTimer';
import { DRINK_OPTIONS } from '../../utils/drinks';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { formatUnits } from '../../utils';
import type { DrinkOption } from '../../types';

export default function SessionScreen() {
  const router = useRouter();
  const { activeSession, addDrink, endSession, isLoading } = useSessionStore();
  const { formatted: timerLabel } = useSessionTimer();

  const [showDrinkPicker, setShowDrinkPicker] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState<DrinkOption>(DRINK_OPTIONS[0]);
  const [caption, setCaption] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [showEndSheet, setShowEndSheet] = useState(false);

  if (!activeSession) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.noSession}>
          <Text style={styles.noSessionIcon}>🍺</Text>
          <Text style={styles.noSessionTitle}>No Active Session</Text>
          <Text style={styles.noSessionBody}>
            Head to a bar and check in to start tracking your night.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const fillPercent = Math.min((activeSession.total_units / 12) * 100, 100);

  const handleAddDrink = async (drink: DrinkOption) => {
    await addDrink(drink);
    setShowDrinkPicker(false);
  };

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((p) => [...p, result.assets[0].uri]);
    }
  };

  const handleEndSession = async () => {
    const session = await endSession(caption, photos);
    if (session) {
      router.replace(`/session/${session.id}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.liveLabel}>🔴 LIVE SESSION</Text>
            <Text style={styles.barName}>{activeSession.bar.name}</Text>
            <Text style={styles.barLoc}>📍 {activeSession.bar.city}</Text>
          </View>
          <View style={styles.timerChip}>
            <Text style={styles.timerText}>{timerLabel}</Text>
          </View>
        </View>

        {/* Cup + Stats */}
        <View style={styles.cupSection}>
          <DrinkCup fillPercent={fillPercent} emoji={selectedDrink.emoji} size="lg" />
          <View style={styles.statsCol}>
            <StatItem label="DRINKS" value={activeSession.total_drinks} />
            <StatItem label="UNITS" value={formatUnits(activeSession.total_units)} accent />
            <StatItem label="TONIGHT" value={activeSession.bar.name} small />
          </View>
        </View>

        {/* Unit warning */}
        {activeSession.total_units >= 8 && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              {activeSession.total_units >= 12
                ? '⚠️ Over the recommended daily limit. Stay safe.'
                : '💛 Approaching the recommended daily limit (8 units).'}
            </Text>
          </View>
        )}

        {/* Drink Log */}
        {activeSession.drinks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TONIGHT'S LOG</Text>
            {activeSession.drinks.map((d, i) => (
              <View
                key={d.id || i}
                style={[
                  styles.drinkRow,
                  i < activeSession.drinks.length - 1 && styles.drinkRowBorder,
                ]}
              >
                <Text style={styles.drinkEmoji}>{d.emoji}</Text>
                <Text style={styles.drinkName}>{d.name}</Text>
                <Text style={styles.drinkUnits}>{d.units} units</Text>
              </View>
            ))}
          </View>
        )}

        {/* Drink picker */}
        {showDrinkPicker && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>WHAT ARE YOU DRINKING?</Text>
            <View style={styles.drinkGrid}>
              {DRINK_OPTIONS.map((d) => (
                <TouchableOpacity
                  key={d.type}
                  style={[
                    styles.drinkOption,
                    selectedDrink.type === d.type && styles.drinkOptionSelected,
                  ]}
                  onPress={() => setSelectedDrink(d)}
                >
                  <Text style={styles.drinkOptionEmoji}>{d.emoji}</Text>
                  <Text style={styles.drinkOptionName}>{d.name}</Text>
                  <Text style={styles.drinkOptionUnits}>{d.units}u</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Button
              label={`Add ${selectedDrink.emoji} ${selectedDrink.name}`}
              onPress={() => handleAddDrink(selectedDrink)}
              style={{ marginTop: 12 }}
            />
          </View>
        )}

        {/* Photos */}
        {photos.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosRow}>
            {photos.map((uri, i) => (
              <Image key={i} source={{ uri }} style={styles.photoThumb} />
            ))}
          </ScrollView>
        )}

        {/* Caption */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CAPTION (OPTIONAL)</Text>
          <TextInput
            style={styles.captionInput}
            placeholder="How's your night going?"
            placeholderTextColor={Colors.muted}
            value={caption}
            onChangeText={setCaption}
            multiline
            maxLength={280}
            selectionColor={Colors.teal}
          />
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            label={showDrinkPicker ? 'Cancel' : '+ Add Drink'}
            variant="secondary"
            onPress={() => setShowDrinkPicker((v) => !v)}
            style={styles.actionBtn}
            icon={showDrinkPicker ? undefined : '🍺'}
          />
          <Button
            label="📸 Photo"
            variant="secondary"
            onPress={handlePickPhoto}
            style={styles.actionBtn}
          />
        </View>

        <Button
          label="End Session"
          variant="danger"
          onPress={() =>
            Alert.alert(
              'End Session?',
              `You've had ${activeSession.total_drinks} drinks (${formatUnits(activeSession.total_units)} units). Post this to your feed?`,
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'End & Post', style: 'destructive', onPress: handleEndSession },
              ]
            )
          }
          isLoading={isLoading}
          style={styles.endBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({ label, value, accent, small }: { label: string; value: any; accent?: boolean; small?: boolean }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          accent && styles.statValueAccent,
          small && styles.statValueSmall,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.lg, paddingBottom: 120 },

  noSession: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  noSessionIcon: { fontSize: 60, marginBottom: 16 },
  noSessionTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    color: Colors.cream,
    letterSpacing: 1,
    marginBottom: 10,
  },
  noSessionBody: { color: Colors.muted, fontSize: FontSize.base, textAlign: 'center', lineHeight: 22 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  liveLabel: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: 4,
  },
  barName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    color: Colors.cream,
    letterSpacing: 1,
  },
  barLoc: { color: Colors.teal, fontSize: FontSize.sm, marginTop: 2 },
  timerChip: {
    backgroundColor: Colors.dangerDim,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  timerText: { color: Colors.danger, fontSize: FontSize.sm, fontWeight: '600' },

  cupSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  statsCol: { flex: 1, gap: 12 },
  statItem: {},
  statLabel: { fontSize: FontSize.xs, color: Colors.muted, letterSpacing: 2 },
  statValue: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 26,
    color: Colors.cream,
    letterSpacing: 1,
  },
  statValueAccent: { color: Colors.teal },
  statValueSmall: { fontSize: FontSize.base, fontFamily: undefined, fontWeight: '600' },

  warningBanner: {
    backgroundColor: `${Colors.warning}22`,
    borderWidth: 1,
    borderColor: `${Colors.warning}55`,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  warningText: { color: Colors.warning, fontSize: FontSize.sm, lineHeight: 18 },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: 12,
  },

  drinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  drinkRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  drinkEmoji: { fontSize: 20, marginRight: 12 },
  drinkName: { flex: 1, color: Colors.cream, fontSize: FontSize.base },
  drinkUnits: { color: Colors.muted, fontSize: FontSize.sm },

  drinkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  drinkOption: {
    width: '22%',
    aspectRatio: 0.9,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
  drinkOptionSelected: {
    borderColor: Colors.teal,
    backgroundColor: `${Colors.teal}15`,
  },
  drinkOptionEmoji: { fontSize: 24 },
  drinkOptionName: { color: Colors.muted, fontSize: 8, textAlign: 'center' },
  drinkOptionUnits: { color: Colors.teal, fontSize: 9 },

  photosRow: { marginBottom: Spacing.lg },

  photoThumb: {
    width: 100,
    height: 100,
    borderRadius: Radius.md,
    marginRight: 8,
    backgroundColor: Colors.surfaceUp,
  },

  captionInput: {
    color: Colors.cream,
    fontSize: FontSize.base,
    lineHeight: 22,
    minHeight: 80,
    textAlignVertical: 'top',
  },

  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionBtn: { flex: 1 },
  endBtn: { marginBottom: 8 },
});
