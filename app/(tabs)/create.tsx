import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { get, ref, set } from 'firebase/database';
import { updateProfile } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';

import { Atmosphere } from '@/components/Atmosphere';
import { FadeInView } from '@/components/FadeInView';
import { ImageViewer } from '@/components/ImageViewer';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { CharacterCounter } from '@/components/ui/CharacterCounter';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TextField } from '@/components/ui/TextField';
import { APP_CONFIG, VALIDATION_MESSAGES } from '@/constants/config';
import { colors, radii, spacing } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { db } from '@/lib/firebase';
import { getFirebaseErrorMessage, isImageSizeValid } from '@/lib/utils';
import { Profile } from '@/types/models';

const EMPTY_IMAGES = ['', '', ''];

export default function CreateProfileScreen() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [bio, setBio] = useState('');
  const [images, setImages] = useState<string[]>(EMPTY_IMAGES);
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [createdAt, setCreatedAt] = useState<number | null>(null);
  const [commentCount, setCommentCount] = useState<number | null>(null);

  // Image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      const snapshot = await get(ref(db, `profiles/${user.uid}`));
      if (snapshot.exists()) {
        const data = snapshot.val() as Profile;
        setDisplayName(data.displayName ?? user.displayName ?? '');
        setBio(data.bio ?? '');
        setImages(data.imagesBase64?.length ? data.imagesBase64 : EMPTY_IMAGES);
        setCreatedAt(data.createdAt ?? null);
        setCommentCount(data.commentCount ?? null);
        setHasProfile(true);
      }
    };

    loadProfile();
  }, [user]);

  const pickImage = async (index: number) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast('Görsel eklemek için galeri izni gerekiyor.', 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const manipulated = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: APP_CONFIG.image.resizeWidth } }],
      {
        compress: APP_CONFIG.image.quality,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    if (!manipulated.base64) {
      showToast('Görsel işlenemedi. Lütfen tekrar deneyin.', 'error');
      return;
    }

    const base64Data = `data:image/jpeg;base64,${manipulated.base64}`;

    if (!isImageSizeValid(base64Data, APP_CONFIG.image.maxSizeKB)) {
      showToast(VALIDATION_MESSAGES.images.tooLarge, 'error');
      return;
    }

    Haptics.selectionAsync();
    const next = [...images];
    next[index] = base64Data;
    setImages(next);
  };

  const removeImage = (index: number) => {
    Haptics.selectionAsync();
    const next = [...images];
    next[index] = '';
    setImages(next);
  };

  const openViewer = (index: number) => {
    if (images[index]) {
      setViewerIndex(index);
      setViewerVisible(true);
    }
  };

  const validateForm = (): boolean => {
    const name = displayName.trim();
    const bioText = bio.trim();
    const imageCount = images.filter(Boolean).length;

    if (name.length < APP_CONFIG.limits.displayName.min) {
      showToast(VALIDATION_MESSAGES.displayName.minLength, 'error');
      return false;
    }
    if (name.length > APP_CONFIG.limits.displayName.max) {
      showToast(VALIDATION_MESSAGES.displayName.maxLength, 'error');
      return false;
    }
    if (bioText.length < APP_CONFIG.limits.bio.min) {
      showToast(VALIDATION_MESSAGES.bio.minLength, 'error');
      return false;
    }
    if (bioText.length > APP_CONFIG.limits.bio.max) {
      showToast(VALIDATION_MESSAGES.bio.maxLength, 'error');
      return false;
    }
    if (imageCount < 3) {
      showToast(VALIDATION_MESSAGES.images.required, 'error');
      return false;
    }

    return true;
  };

  const saveProfile = async () => {
    if (!user) return;
    if (!validateForm()) return;

    try {
      setLoading(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (user.displayName !== displayName.trim()) {
        await updateProfile(user, { displayName: displayName.trim() });
      }

      const now = Date.now();
      const payload: Omit<Profile, 'id'> = {
        ownerUid: user.uid,
        displayName: displayName.trim(),
        bio: bio.trim(),
        imagesBase64: images,
        createdAt: createdAt ?? now,
        updatedAt: now,
        commentCount: commentCount ?? 0,
      };

      await set(ref(db, `profiles/${user.uid}`), payload);
      setHasProfile(true);
      showToast('Profil kaydedildi!', 'success');
    } catch (error) {
      showToast(getFirebaseErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const filledImages = images.filter(Boolean);

  return (
    <SafeAreaView style={styles.container}>
      <Atmosphere />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <FadeInView>
            <SectionHeader
              title={hasProfile ? 'Profilini düzenle' : 'Profilini oluştur'}
              subtitle="3 görsel seç ve kendini tanıt."
            />

            <View style={styles.imageRow}>
              {images.map((uri, index) => (
                <View key={`image-slot-${index}`} style={styles.imageSlotWrap}>
                  <Pressable
                    style={styles.imageSlot}
                    onPress={() => (uri ? openViewer(index) : pickImage(index))}
                    onLongPress={() => uri && removeImage(index)}>
                    {uri ? (
                      <Image source={{ uri }} style={styles.image} resizeMode="cover" />
                    ) : (
                      <View style={styles.placeholder}>
                        <Ionicons name="add" size={28} color={colors.textMuted} />
                        <AppText variant="caption">Görsel {index + 1}</AppText>
                      </View>
                    )}
                  </Pressable>
                  {uri ? (
                    <Pressable style={styles.removeButton} onPress={() => removeImage(index)}>
                      <Ionicons name="close" size={16} color={colors.surface} />
                    </Pressable>
                  ) : null}
                </View>
              ))}
            </View>

            <AppText variant="caption" style={styles.hint}>
              Görsele uzun bas veya × butonuna dokun kaldırmak için
            </AppText>

            <View style={styles.field}>
              <TextField
                label="GÖRÜNEN İSİM"
                value={displayName}
                onChangeText={setDisplayName}
                maxLength={APP_CONFIG.limits.displayName.max + 5}
              />
              <CharacterCounter
                current={displayName.length}
                max={APP_CONFIG.limits.displayName.max}
              />
            </View>

            <View style={styles.field}>
              <TextField
                label="KISA BİYOGRAFİ"
                value={bio}
                onChangeText={setBio}
                multiline
                style={styles.bio}
                maxLength={APP_CONFIG.limits.bio.max + 10}
              />
              <CharacterCounter current={bio.length} max={APP_CONFIG.limits.bio.max} />
            </View>

            <Button
              title={hasProfile ? 'Değişiklikleri kaydet' : 'Profili oluştur'}
              onPress={saveProfile}
              loading={loading}
            />
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>

      <ImageViewer
        images={filledImages}
        initialIndex={Math.min(viewerIndex, filledImages.length - 1)}
        visible={viewerVisible}
        onClose={() => setViewerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  imageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  imageSlotWrap: {
    flex: 1,
    position: 'relative',
  },
  imageSlot: {
    height: 140,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  field: {
    marginTop: spacing.sm,
  },
  bio: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
