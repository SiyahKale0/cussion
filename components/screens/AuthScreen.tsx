import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import * as Haptics from 'expo-haptics';

import { Atmosphere } from '@/components/Atmosphere';
import { FadeInView } from '@/components/FadeInView';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { CharacterCounter } from '@/components/ui/CharacterCounter';
import { TextField } from '@/components/ui/TextField';
import { TabSwitch } from '@/components/ui/TabSwitch';
import { APP_CONFIG } from '@/constants/config';
import { colors, spacing } from '@/constants/theme';
import { auth } from '@/lib/firebase';
import { getFirebaseErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';

export function AuthScreen() {
  const { showToast } = useToast();
  const [tabIndex, setTabIndex] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = tabIndex === 0;

  const validateForm = (): boolean => {
    if (!email.trim()) {
      showToast('E-posta adresi gerekli.', 'error');
      return false;
    }
    if (!password) {
      showToast('Şifre gerekli.', 'error');
      return false;
    }
    if (password.length < 6) {
      showToast('Şifre en az 6 karakter olmalı.', 'error');
      return false;
    }
    if (!isLogin) {
      if (!displayName.trim()) {
        showToast('İsim alanı gerekli.', 'error');
        return false;
      }
      if (displayName.trim().length < APP_CONFIG.limits.displayName.min) {
        showToast(`İsim en az ${APP_CONFIG.limits.displayName.min} karakter olmalı.`, 'error');
        return false;
      }
    }
    return true;
  };

  const submit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast('Hoş geldin!', 'success');
      } else {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(result.user, { displayName: displayName.trim() });
        showToast('Hesabın oluşturuldu!', 'success');
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(getFirebaseErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', android: undefined })}>
      <Atmosphere />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <FadeInView style={styles.content}>
          <View style={styles.header}>
            <AppText variant="title">Cussion</AppText>
            <AppText style={styles.subtitle}>
              Modern kişi eleştiri ve anı defteri platformu.
            </AppText>
          </View>

          <TabSwitch
            tabs={['Giriş Yap', 'Kayıt Ol']}
            activeIndex={tabIndex}
            onTabChange={setTabIndex}
          />

          <View style={styles.form}>
            {!isLogin ? (
              <View>
                <TextField
                  label="GÖRÜNEN İSİM"
                  value={displayName}
                  onChangeText={setDisplayName}
                  autoCapitalize="words"
                  maxLength={APP_CONFIG.limits.displayName.max + 5}
                />
                <CharacterCounter
                  current={displayName.length}
                  max={APP_CONFIG.limits.displayName.max}
                />
              </View>
            ) : null}

            <TextField
              label="E-POSTA"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <TextField
              label="ŞİFRE"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />

            <Button
              title={isLogin ? 'Giriş yap' : 'Hesap oluştur'}
              onPress={submit}
              loading={loading}
            />
          </View>

          <View style={styles.footer}>
            <AppText variant="caption" style={styles.footerText}>
              Devam ederek kullanım şartlarını kabul etmiş olursunuz.
            </AppText>
          </View>
        </FadeInView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  subtitle: {
    color: colors.textMuted,
    textAlign: 'center',
  },
  form: {
    gap: spacing.md,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: colors.textMuted,
    textAlign: 'center',
  },
});
