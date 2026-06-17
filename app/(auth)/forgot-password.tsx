import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { authService } from '../../src/services/auth';
import { Input, Button } from '../../src/components/ui';
import { Colors, FontSize, Spacing, Radius } from '../../src/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) return;
    setIsLoading(true);
    try {
      await authService.resetPassword(email.trim());
      setSent(true);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>FORGOT{'\n'}PASSWORD?</Text>
        <Text style={styles.subtitle}>
          Enter your email and we'll send you a reset link.
        </Text>

        {sent ? (
          <View style={styles.successCard}>
            <Text style={styles.successIcon}>✉️</Text>
            <Text style={styles.successTitle}>Check your inbox</Text>
            <Text style={styles.successBody}>
              We've sent a reset link to {email}. Check your spam folder if you don't see it.
            </Text>
            <Button
              label="Back to Sign In"
              onPress={() => router.replace('/(auth)/sign-in')}
              style={{ marginTop: 20 }}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Input
              label="EMAIL"
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              icon="📧"
            />
            <Button
              label="Send Reset Link"
              onPress={handleSubmit}
              isLoading={isLoading}
              disabled={!email.trim()}
              size="lg"
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { flex: 1, padding: Spacing.xxl },
  back: { marginBottom: Spacing.xxl },
  backText: { color: Colors.teal, fontSize: FontSize.base },
  title: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 52,
    color: Colors.cream,
    letterSpacing: 4,
    lineHeight: 56,
    marginBottom: Spacing.md,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: FontSize.base,
    lineHeight: 22,
    marginBottom: Spacing.xxl,
  },
  form: { gap: Spacing.lg },
  successCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  successIcon: { fontSize: 48, marginBottom: Spacing.lg },
  successTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 26,
    color: Colors.cream,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  successBody: {
    color: Colors.muted,
    fontSize: FontSize.base,
    textAlign: 'center',
    lineHeight: 22,
  },
});
