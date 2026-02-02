# Cussion

Kişiler hakkında anonim veya açık yorumlar bırakabileceğiniz sosyal platform. Dijital hatıra defteri.

## Ozellikler

- Kimlik dogrulama (Firebase Auth)
- Profil olusturma (3 gorsel + biyografi)
- Anonim veya isimli yorum birakma
- Gercek zamanli yorum akisi
- Minimalist arayuz

## Teknolojiler

- React Native / Expo SDK 54
- Expo Router
- Firebase Realtime Database
- Firebase Authentication
- TypeScript

## Kurulum

```bash
npm install
```

## Firebase Yapilandirmasi

`.env.example` dosyasini `.env` olarak kopyala ve Firebase bilgilerini doldur:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://your_project.firebasedatabase.app
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Firebase Console ayarlari:

Authentication: Email/Password aktif et

Realtime Database kurallari:

```json
{
  "rules": {
    "profiles": {
      "$profileId": {
        ".read": "auth != null",
        ".write": "auth != null && auth.uid == $profileId",
        "commentCount": {
          ".write": "auth != null"
        }
      }
    },
    "comments": {
      "$profileId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```

## Baslatma

```bash
npx expo start
```

## Proje Yapisi

```
app/
  (tabs)/
    index.tsx      - Profil listesi
    create.tsx     - Profil olusturma
    me.tsx         - Kullanicinin profili
  profile/
    [id].tsx       - Profil detay
  settings.tsx     - Hesap ayarlari

components/
  ui/              - UI bilesenleri
  cards/           - Kart bilesenleri
  CommentForm.tsx  - Yorum formu
  ImageGrid.tsx    - Fotograf gridi

providers/
  AuthProvider.tsx - Auth context
  ToastProvider.tsx - Bildirim sistemi

lib/
  firebase.ts      - Firebase config
  utils.ts         - Yardimci fonksiyonlar
```

## Veritabani Yapisi

```
/profiles/{userId}
  displayName: string
  bio: string
  imagesBase64: string[]
  commentCount: number
  createdAt: number

/comments/{profileId}/{commentId}
  authorUid: string | null
  authorDisplayName: string
  text: string
  isAnonymous: boolean
  createdAt: number
```

## Lisans

MIT
