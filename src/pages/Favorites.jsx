import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';

export default function Favorites() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'recipes'),
      where('favoritedBy', 'array-contains', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setRecipes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [user.uid]);

  return (
    <section>
      <header className="page-header">
        <h1>Your favorites</h1>
        <p className="muted">Recipes you've starred for later.</p>
      </header>
      {loading ? (
        <p>Loading…</p>
      ) : recipes.length === 0 ? (
        <div className="empty">
          <h2>No favorites yet</h2>
          <p className="muted">
            Tap the ★ on any recipe to save it here.
          </p>
        </div>
      ) : (
        <div className="grid">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </section>
  );
}
