export type Profile = {
  id: string;
  ownerUid: string;
  displayName: string;
  bio: string;
  imagesBase64: string[];
  tags?: string[];
  commentCount?: number;
  createdAt: number;
  updatedAt?: number;
};

export type Comment = {
  id: string;
  authorUid: string | null;
  authorDisplayName: string;
  text: string;
  isAnonymous: boolean;
  createdAt: number;
};

export type User = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export type ToastType = 'success' | 'error' | 'info';

export type ValidationResult = {
  isValid: boolean;
  message?: string;
};
