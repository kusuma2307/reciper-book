import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../hooks/useRecipes';
import RecipeCard from '../components/RecipeCard';

export default function MyRecipes() {
  const { user } = useAuth();
  const { recipes, loading } = useRecipes({ ownerUid: user.uid });

  return (
    <section>
      <header className="page-header row between">
        <div>
          <h1>My recipes</h1>
          <p className="muted">Everything you've published.</p>
        </div>
        <Link to="/add" className="btn primary">+ New recipe</Link>
      </header>
      {loading ? (
        <p>Loading…</p>
      ) : recipes.length === 0 ? (
        <div className="empty">
          <h2>No recipes yet</h2>
          <p className="muted">Your first dish is just a click away.</p>
          <Link to="/add" className="btn primary">Add a recipe</Link>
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
