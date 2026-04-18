import { useMemo, useState } from 'react';
import RecipeCard from '../components/RecipeCard';
import SearchFilter from '../components/SearchFilter';
import { useRecipes } from '../hooks/useRecipes';

export default function Home() {
  const { recipes, loading } = useRecipes();
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    cuisine: '',
    difficulty: ''
  });

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return recipes.filter((r) => {
      if (filters.category && r.category !== filters.category) return false;
      if (filters.cuisine && r.cuisine !== filters.cuisine) return false;
      if (filters.difficulty && r.difficulty !== filters.difficulty) return false;
      if (!q) return true;
      const inTitle = r.title?.toLowerCase().includes(q);
      const inDesc = r.description?.toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) =>
        (i.name || '').toLowerCase().includes(q)
      );
      return inTitle || inDesc || inIng;
    });
  }, [recipes, filters]);

  return (
    <section>
      <header className="page-header">
        <h1>Browse recipes</h1>
        <p className="muted">
          Discover what the community is cooking. {recipes.length} recipes total.
        </p>
      </header>
      <SearchFilter filters={filters} setFilters={setFilters} />
      {loading ? (
        <p>Loading recipes…</p>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <h2>No recipes match</h2>
          <p className="muted">Try clearing the filters or adding a new one.</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </section>
  );
}
