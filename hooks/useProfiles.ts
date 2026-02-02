import { useCallback, useEffect, useState } from 'react';
import { onValue, ref } from 'firebase/database';

import { db } from '@/lib/firebase';
import { Profile } from '@/types/models';

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const profilesRef = ref(db, 'profiles');
    
    const unsubscribe = onValue(
      profilesRef,
      (snapshot) => {
        const data = snapshot.val() ?? {};
        const mapped = Object.entries(data).map(([id, value]) => ({
          id,
          ...(value as Omit<Profile, 'id'>),
        }));
        mapped.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        setProfiles(mapped);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
  }, []);

  return { profiles, loading, error, refresh };
}
