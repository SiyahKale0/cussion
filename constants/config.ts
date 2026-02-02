/**
 * Uygulama sabitleri ve konfigürasyonları
 */

export const APP_CONFIG = {
  // Karakter limitleri
  limits: {
    displayName: {
      min: 2,
      max: 30,
    },
    bio: {
      min: 10,
      max: 300,
    },
    comment: {
      min: 3,
      max: 500,
    },
  },

  // Görsel ayarları
  image: {
    maxCount: 3,
    maxSizeKB: 500,
    quality: 0.7,
    resizeWidth: 900,
  },

  // Pagination
  pagination: {
    profilesPerPage: 20,
    commentsPerPage: 30,
  },
};

export const VALIDATION_MESSAGES = {
  displayName: {
    required: 'İsim alanı zorunlu.',
    minLength: `İsim en az ${APP_CONFIG.limits.displayName.min} karakter olmalı.`,
    maxLength: `İsim en fazla ${APP_CONFIG.limits.displayName.max} karakter olabilir.`,
  },
  bio: {
    required: 'Bio alanı zorunlu.',
    minLength: `Bio en az ${APP_CONFIG.limits.bio.min} karakter olmalı.`,
    maxLength: `Bio en fazla ${APP_CONFIG.limits.bio.max} karakter olabilir.`,
  },
  comment: {
    required: 'Yorum alanı zorunlu.',
    minLength: `Yorum en az ${APP_CONFIG.limits.comment.min} karakter olmalı.`,
    maxLength: `Yorum en fazla ${APP_CONFIG.limits.comment.max} karakter olabilir.`,
  },
  images: {
    required: 'Profil için 3 görsel eklemelisiniz.',
    tooLarge: 'Görsel boyutu çok büyük. Lütfen daha küçük bir görsel seçin.',
  },
};
