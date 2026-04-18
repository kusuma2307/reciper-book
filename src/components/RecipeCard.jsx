import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toggleFavorite } from '../firebase/recipes';

export default function RecipeCard({ recipe }) {
  const { user } = useAuth();
  const isFav = user && recipe.favoritedBy?.includes(user.uid);

  const handleFav = async (e) => {
    e.preventDefault();
    if (!user) return;
    await toggleFavorite(recipe.id, user.uid, isFav);
  };

  return (
    <Link to={`/recipes/${recipe.id}`} className="card">
      <div
        className="card-img"
        style={{
          backgroundImage: recipe.imageUrl
            ? `url(${recipe.imageUrl})`
            : 'linear-gradient(135deg,#ffb88c,#de6262)'
        }}
      >
        {!recipe.imageUrl && <span className="card-img-emoji">🥘</span>}
        {user && (
          <button
            className={`fav ${isFav ? 'on' : ''}`}
            onClick={handleFav}
            aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
            title={isFav ? 'Remove favorite' : 'Add favorite'}
          >
            {isFav ? '★' : '☆'}
          </button>
        )}
      </div>
      <div className="card-body">
        <h3>{recipe.title}</h3>
        <div className="card-meta">
          {recipe.cuisine && <span className="tag">{recipe.cuisine}</span>}
          {recipe.category && <span className="tag">{recipe.category}</span>}
          {recipe.difficulty && (
            <span className={`tag difficulty ${recipe.difficulty}`}>
              {recipe.difficulty}
            </span>
          )}
        </div>
        <p className="muted clamp-2">
          {recipe.description || 'No description yet.'}
        </p>
        <small className="muted">by {recipe.ownerName}</small>
      </div>
    </Link>
  );
}
