import React from 'react';
import {
  TouchableOpacity,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

// ─── Button ───────────────────────────────────────────────────────────────────
interface ButtonProps {
  onPress: () => void;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  onPress,
  label,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  style,
  icon,
  size = 'md',
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  const variantStyles: Record<string, ViewStyle> = {
    primary: { backgroundColor: Colors.teal },
    secondary: {
      backgroundColor: Colors.surfaceUp,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    danger: {
      backgroundColor: Colors.surfaceUp,
      borderWidth: 1,
      borderColor: Colors.danger,
    },
    ghost: { backgroundColor: Colors.transparent },
  };

  const textColors: Record<string, string> = {
    primary: Colors.bg,
    secondary: Colors.cream,
    danger: Colors.danger,
    ghost: Colors.muted,
  };

  const paddings: Record<string, number> = { sm: 10, md: 14, lg: 18 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.btn,
        variantStyles[variant],
        { paddingVertical: paddings[size] },
        isDisabled && styles.btnDisabled,
        style,
      ]}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'primary' ? Colors.bg : Colors.teal} />
      ) : (
        <Text
          style={[
            styles.btnText,
            { color: textColors[variant] },
            size === 'lg' && styles.btnTextLg,
            size === 'sm' && styles.btnTextSm,
          ]}
        >
          {icon ? `${icon} ${label}` : label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: string;
}

export function Input({ label, error, icon, style, ...props }: InputProps) {
  return (
    <View style={styles.inputWrapper}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[styles.inputContainer, error ? styles.inputError : null]}>
        {icon && <Text style={styles.inputIcon}>{icon}</Text>}
        <TextInput
          style={[styles.input, style as TextStyle]}
          placeholderTextColor={Colors.muted}
          selectionColor={Colors.teal}
          {...props}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({
  children,
  style,
  padding = Spacing.lg,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
}) {
  return (
    <View style={[styles.card, { padding }, style]}>
      {children}
    </View>
  );
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────
export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

// ─── Badge chip ───────────────────────────────────────────────────────────────
export function BadgeChip({ label, active }: { label: string; active?: boolean }) {
  return (
    <View style={[styles.badgeChip, active && styles.badgeChipActive]}>
      <Text style={[styles.badgeText, active && styles.badgeTextActive]}>{label}</Text>
    </View>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[styles.divider, style]} />;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  btn: {
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontSize: FontSize.base,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  btnTextLg: { fontSize: FontSize.lg, letterSpacing: 2 },
  btnTextSm: { fontSize: FontSize.sm },

  inputWrapper: { gap: 6 },
  inputLabel: {
    fontSize: FontSize.sm,
    color: Colors.muted,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },
  inputError: { borderColor: Colors.danger },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: {
    flex: 1,
    color: Colors.cream,
    fontSize: FontSize.base,
    paddingVertical: Spacing.md,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
  },

  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
  },

  sectionLabel: {
    fontSize: FontSize.sm,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },

  badgeChip: {
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeChipActive: {
    backgroundColor: `${Colors.brass}22`,
    borderColor: `${Colors.brass}55`,
  },
  badgeText: { color: Colors.muted, fontSize: FontSize.sm },
  badgeTextActive: { color: Colors.brassLight },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
