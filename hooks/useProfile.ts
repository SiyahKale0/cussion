import { useEffect, useState } from 'react';
import { onValue, ref } from 'firebase/database';

import { db } from '@/lib/firebase';
import { Comment, Profile } from '@/types/models';

export function useProfile(profileId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profileId) {
      setLoading(false);
      return;
    }

    const profileRef = ref(db, `profiles/${profileId}`);
    const commentsRef = ref(db, `comments/${profileId}`);

    const unsubscribeProfile = onValue(
      profileRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setProfile({
            id: profileId,
            ...(snapshot.val() as Omit<Profile, 'id'>),
          });
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    const unsubscribeComments = onValue(
      commentsRef,
      (snapshot) => {
        const data = snapshot.val() ?? {};
        const mapped = Object.entries(data).map(([id, value]) => ({
          id,
          ...(value as Omit<Comment, 'id'>),
        }));
        mapped.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        setComments(mapped);
      }
    );

    return () => {
      unsubscribeProfile();
      unsubscribeComments();
    };
  }, [profileId]);

  return { profile, comments, loading, error };
}
