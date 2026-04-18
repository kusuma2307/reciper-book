import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Subscribe to the recipes collection in real time.
// If `ownerUid` is passed, only that user's recipes are returned.
export function useRecipes({ ownerUid } = {}) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const base = collection(db, 'recipes');
    const q = ownerUid
      ? query(base, where('ownerUid', '==', ownerUid), orderBy('createdAt', 'desc'))
      : query(base, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      (snap) => {
        setRecipes(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsub;
  }, [ownerUid]);

  return { recipes, loading, error };
}
