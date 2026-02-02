/**
 * Zaman damgasını insanların okuyabileceği formata dönüştürür
 * örn: "5 dakika önce", "2 saat önce", "3 gün önce"
 */
export function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (seconds < 60) {
    return 'Az önce';
  }
  if (minutes < 60) {
    return `${minutes} dakika önce`;
  }
  if (hours < 24) {
    return `${hours} saat önce`;
  }
  if (days < 7) {
    return `${days} gün önce`;
  }
  if (weeks < 4) {
    return `${weeks} hafta önce`;
  }
  if (months < 12) {
    return `${months} ay önce`;
  }

  return new Date(timestamp).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Firebase hata kodlarını Türkçe mesajlara dönüştürür
 */
export function getFirebaseErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Beklenmeyen bir hata oluştu.';
  }

  const message = error.message.toLowerCase();

  if (message.includes('auth/email-already-in-use')) {
    return 'Bu e-posta adresi zaten kullanılıyor.';
  }
  if (message.includes('auth/invalid-email')) {
    return 'Geçersiz e-posta adresi.';
  }
  if (message.includes('auth/user-not-found')) {
    return 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.';
  }
  if (message.includes('auth/wrong-password') || message.includes('auth/invalid-credential')) {
    return 'E-posta veya şifre hatalı.';
  }
  if (message.includes('auth/weak-password')) {
    return 'Şifre en az 6 karakter olmalı.';
  }
  if (message.includes('auth/too-many-requests')) {
    return 'Çok fazla deneme yaptınız. Lütfen biraz bekleyin.';
  }
  if (message.includes('auth/network-request-failed')) {
    return 'İnternet bağlantınızı kontrol edin.';
  }
  if (message.includes('permission-denied') || message.includes('permission_denied')) {
    return 'Bu işlem için yetkiniz yok.';
  }

  return 'Bir hata oluştu. Lütfen tekrar deneyin.';
}

/**
 * Karakter sayısını kontrol eder ve uyarı mesajı döndürür
 */
export function getCharacterCountInfo(text: string, maxLength: number): { count: number; warning: boolean; message: string } {
  const count = text.length;
  const remaining = maxLength - count;
  const warning = remaining <= 20;
  
  return {
    count,
    warning,
    message: remaining >= 0 ? `${remaining} karakter kaldı` : `${Math.abs(remaining)} karakter fazla`,
  };
}

/**
 * Base64 string boyutunu hesaplar (yaklaşık KB)
 */
export function getBase64SizeKB(base64: string): number {
  const padding = (base64.match(/=/g) || []).length;
  const base64Length = base64.length;
  const sizeInBytes = (base64Length * 3) / 4 - padding;
  return Math.round(sizeInBytes / 1024);
}

/**
 * Görsel boyutunun kabul edilebilir olup olmadığını kontrol eder (max 500KB)
 */
export function isImageSizeValid(base64: string, maxKB: number = 500): boolean {
  return getBase64SizeKB(base64) <= maxKB;
}
