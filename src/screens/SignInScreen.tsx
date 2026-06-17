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
import { useAuthStore } from '../../store/authStore';
import { Input, Button } from '../../components/ui';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Fill in all fields');
      return;
    }
    try {
      await signIn(email.trim(), password);
    } catch (e: any) {
      // error shown from store
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Logo */}
          <View style={styles.logoSection}>
            <Text style={styles.logo}>ALCOL</Text>
            <Text style={styles.tagline}>Track your nights. Share your rounds.</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>🍺</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {error && (
              <TouchableOpacity style={styles.errorBanner} onPress={clearError}>
                <Text style={styles.errorText}>{error}</Text>
              </TouchableOpacity>
            )}

            <Input
              label="EMAIL"
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              icon="📧"
            />

            <Input
              label="PASSWORD"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              icon="🔒"
            />

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => router.push('/(auth)/forgot-password')}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <Button
              label="Sign In"
              onPress={handleSignIn}
              isLoading={isLoading}
              style={styles.submitBtn}
              size="lg"
            />
          </View>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>New here? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-up')}>
              <Text style={styles.signupLink}>Create an account →</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: {
    flexGrow: 1,
    padding: Spacing.xxl,
    justifyContent: 'center',
  },

  logoSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  logo: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 64,
    letterSpacing: 8,
    color: Colors.brassLight,
    textShadowColor: `${Colors.brass}44`,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 16,
  },
  tagline: {
    color: Colors.muted,
    fontSize: FontSize.base,
    marginTop: 6,
    letterSpacing: 0.5,
  },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.xxl,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontSize: 18 },

  form: { gap: Spacing.lg, marginBottom: Spacing.xl },

  errorBanner: {
    backgroundColor: `${Colors.danger}22`,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorText: { color: Colors.danger, fontSize: FontSize.sm },

  forgotPassword: { alignSelf: 'flex-end' },
  forgotText: { color: Colors.teal, fontSize: FontSize.sm },

  submitBtn: { marginTop: 8 },

  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: { color: Colors.muted, fontSize: FontSize.base },
  signupLink: { color: Colors.teal, fontSize: FontSize.base, fontWeight: '600' },
});
