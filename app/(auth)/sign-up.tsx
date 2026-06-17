import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { Input, Button } from '../../src/components/ui';
import { Colors, FontSize, Spacing, Radius } from '../../src/theme';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({
    email: '',
    password: '',
    username: '',
    display_name: '',
  });

  const update = (field: keyof typeof form) => (val: string) =>
    setForm((f) => ({ ...f, [field]: val }));

  const handleSignUp = async () => {
    const { email, password, username, display_name } = form;
    if (!email || !password || !username || !display_name) {
      Alert.alert('Fill in all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password must be at least 6 characters');
      return;
    }
    if (!/^[a-z0-9_]+$/.test(username.toLowerCase())) {
      Alert.alert('Username can only contain letters, numbers, and underscores');
      return;
    }
    try {
      await signUp(email.trim(), password, username.trim(), display_name.trim());
    } catch (e) { /* handled by store */ }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.back} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>JOIN ALCOL</Text>
          <Text style={styles.subtitle}>Your nights, tracked.</Text>

          <View style={styles.form}>
            {error && (
              <TouchableOpacity style={styles.errorBanner} onPress={clearError}>
                <Text style={styles.errorText}>{error}</Text>
              </TouchableOpacity>
            )}

            <Input
              label="YOUR NAME"
              placeholder="Alex Mercer"
              value={form.display_name}
              onChangeText={update('display_name')}
              autoCapitalize="words"
              icon="👤"
            />
            <Input
              label="USERNAME"
              placeholder="alex_alcol"
              value={form.username}
              onChangeText={(v) => update('username')(v.toLowerCase())}
              autoCapitalize="none"
              icon="@"
            />
            <Input
              label="EMAIL"
              placeholder="your@email.com"
              value={form.email}
              onChangeText={update('email')}
              keyboardType="email-address"
              autoCapitalize="none"
              icon="📧"
            />
            <Input
              label="PASSWORD"
              placeholder="Min. 6 characters"
              value={form.password}
              onChangeText={update('password')}
              secureTextEntry
              icon="🔒"
            />

            <Text style={styles.disclaimer}>
              By signing up you confirm you are of legal drinking age in your country. Drink responsibly.
            </Text>

            <Button
              label="Create Account 🍺"
              onPress={handleSignUp}
              isLoading={isLoading}
              size="lg"
              style={{ marginTop: 8 }}
            />
          </View>

          <View style={styles.signinRow}>
            <Text style={styles.signinText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-in')}>
              <Text style={styles.signinLink}>Sign in →</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, padding: Spacing.xxl },

  back: { marginBottom: Spacing.xl },
  backText: { color: Colors.teal, fontSize: FontSize.base },

  title: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 48,
    color: Colors.brassLight,
    letterSpacing: 6,
    marginBottom: 6,
  },
  subtitle: { color: Colors.muted, fontSize: FontSize.lg, marginBottom: Spacing.xxl },

  form: { gap: Spacing.lg, marginBottom: Spacing.xl },
  errorBanner: {
    backgroundColor: `${Colors.danger}22`,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorText: { color: Colors.danger, fontSize: FontSize.sm },
  disclaimer: { color: Colors.muted, fontSize: FontSize.sm, lineHeight: 18 },

  signinRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingBottom: 20 },
  signinText: { color: Colors.muted, fontSize: FontSize.base },
  signinLink: { color: Colors.teal, fontSize: FontSize.base, fontWeight: '600' },
});
