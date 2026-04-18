import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { deleteRecipe, toggleFavorite } from '../firebase/recipes';

export default function RecipeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'recipes', id), (snap) => {
      setRecipe(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  if (loading) return <p>Loading recipe…</p>;
  if (!recipe) {
    return (
      <div className="empty">
        <h2>Recipe not found</h2>
        <Link to="/" className="btn primary">Back to browse</Link>
      </div>
    );
  }

  const isOwner = user && user.uid === recipe.ownerUid;
  const isFav = user && recipe.favoritedBy?.includes(user.uid);

  const handleDelete = async () => {
    if (!confirm('Delete this recipe? This cannot be undone.')) return;
    setBusy(true);
    try {
      await deleteRecipe(recipe.id, recipe.imagePath);
      navigate('/my-recipes');
    } finally {
      setBusy(false);
    }
  };

  const handleFav = () => toggleFavorite(recipe.id, user.uid, isFav);

  return (
    <article className="detail">
      <div
        className="detail-hero"
        style={{
          backgroundImage: recipe.imageUrl
            ? `url(${recipe.imageUrl})`
            : 'linear-gradient(135deg,#ffb88c,#de6262)'
        }}
      >
        {!recipe.imageUrl && <span className="hero-emoji">🍽️</span>}
      </div>

      <header className="detail-head">
        <div>
          <h1>{recipe.title}</h1>
          <p className="muted">
            by {recipe.ownerName}
            {recipe.category && ` · ${recipe.category}`}
            {recipe.cuisine && ` · ${recipe.cuisine}`}
          </p>
          <div className="card-meta">
            {recipe.difficulty && (
              <span className={`tag difficulty ${recipe.difficulty}`}>
                {recipe.difficulty}
              </span>
            )}
            {recipe.prepTime && (
              <span className="tag">Prep {recipe.prepTime} min</span>
            )}
            {recipe.cookTime && (
              <span className="tag">Cook {recipe.cookTime} min</span>
            )}
            {recipe.servings && (
              <span className="tag">{recipe.servings} servings</span>
            )}
          </div>
        </div>
        <div className="detail-actions">
          {user && (
            <button
              className={`btn ${isFav ? 'primary' : 'ghost'}`}
              onClick={handleFav}
            >
              {isFav ? '★ Favorited' : '☆ Favorite'}
            </button>
          )}
          {isOwner && (
            <>
              <Link to={`/edit/${recipe.id}`} className="btn ghost">
                Edit
              </Link>
              <button
                className="btn danger"
                onClick={handleDelete}
                disabled={busy}
              >
                {busy ? 'Deleting…' : 'Delete'}
              </button>
            </>
          )}
        </div>
      </header>

      {recipe.description && (
        <p className="detail-desc">{recipe.description}</p>
      )}

      <div className="detail-body">
        <section>
          <h2>Ingredients</h2>
          {recipe.ingredients?.length ? (
            <ul className="ingredients">
              {recipe.ingredients.map((i, idx) => (
                <li key={idx}>
                  <strong>{i.amount}</strong> {i.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No ingredients listed.</p>
          )}
        </section>

        <section>
          <h2>Steps</h2>
          {recipe.steps?.length ? (
            <ol className="steps">
              {recipe.steps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ol>
          ) : (
            <p className="muted">No steps provided.</p>
          )}
        </section>
      </div>
    </article>
  );
}
