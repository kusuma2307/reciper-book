import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORIES,
  CUISINES,
  DIFFICULTIES
} from '../components/SearchFilter';
import {
  createRecipe,
  getRecipe,
  updateRecipe
} from '../firebase/recipes';

const emptyIngredient = { name: '', amount: '' };
const emptyStep = '';

export default function RecipeForm({ mode = 'create' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    cuisine: '',
    difficulty: 'easy',
    prepTime: '',
    cookTime: '',
    servings: '',
    ingredients: [{ ...emptyIngredient }],
    steps: [emptyStep]
  });
  const [imageFile, setImageFile] = useState(null);
  const [existing, setExisting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'edit' && id) {
      (async () => {
        const r = await getRecipe(id);
        if (!r) {
          setError('Recipe not found.');
          return;
        }
        if (r.ownerUid !== user.uid) {
          setError('You can only edit your own recipes.');
          return;
        }
        setExisting(r);
        setForm({
          title: r.title ?? '',
          description: r.description ?? '',
          category: r.category ?? '',
          cuisine: r.cuisine ?? '',
          difficulty: r.difficulty ?? 'easy',
          prepTime: r.prepTime ?? '',
          cookTime: r.cookTime ?? '',
          servings: r.servings ?? '',
          ingredients: r.ingredients?.length
            ? r.ingredients
            : [{ ...emptyIngredient }],
          steps: r.steps?.length ? r.steps : [emptyStep]
        });
      })();
    }
  }, [mode, id, user]);

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const updateIngredient = (i, patch) =>
    setForm((f) => {
      const next = [...f.ingredients];
      next[i] = { ...next[i], ...patch };
      return { ...f, ingredients: next };
    });
  const addIngredient = () =>
    setForm((f) => ({
      ...f,
      ingredients: [...f.ingredients, { ...emptyIngredient }]
    }));
  const removeIngredient = (i) =>
    setForm((f) => ({
      ...f,
      ingredients: f.ingredients.filter((_, idx) => idx !== i)
    }));

  const updateStep = (i, v) =>
    setForm((f) => {
      const next = [...f.steps];
      next[i] = v;
      return { ...f, steps: next };
    });
  const addStep = () =>
    setForm((f) => ({ ...f, steps: [...f.steps, emptyStep] }));
  const removeStep = (i) =>
    setForm((f) => ({ ...f, steps: f.steps.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    const cleaned = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      ingredients: form.ingredients.filter((i) => i.name.trim()),
      steps: form.steps.map((s) => s.trim()).filter(Boolean)
    };
    setBusy(true);
    try {
      if (mode === 'create') {
        await createRecipe({
          data: cleaned,
          imageFile,
          owner: user
        });
      } else {
        await updateRecipe(id, {
          data: cleaned,
          imageFile,
          owner: user
        });
      }
      navigate('/my-recipes');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="form-page">
      <h1>{mode === 'edit' ? 'Edit recipe' : 'Add a new recipe'}</h1>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>Title *</label>
        <input
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          required
        />

        <label>Short description</label>
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
        />

        <div className="row">
          <div className="col">
            <label>Category</label>
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c || '— Select —'}
                </option>
              ))}
            </select>
          </div>
          <div className="col">
            <label>Cuisine</label>
            <select
              value={form.cuisine}
              onChange={(e) => updateField('cuisine', e.target.value)}
            >
              {CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c || '— Select —'}
                </option>
              ))}
            </select>
          </div>
          <div className="col">
            <label>Difficulty</label>
            <select
              value={form.difficulty}
              onChange={(e) => updateField('difficulty', e.target.value)}
            >
              {DIFFICULTIES.filter(Boolean).map((d) => (
                <option key={d} value={d}>
                  {d[0].toUpperCase() + d.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row">
          <div className="col">
            <label>Prep time (min)</label>
            <input
              type="number"
              min="0"
              value={form.prepTime}
              onChange={(e) => updateField('prepTime', e.target.value)}
            />
          </div>
          <div className="col">
            <label>Cook time (min)</label>
            <input
              type="number"
              min="0"
              value={form.cookTime}
              onChange={(e) => updateField('cookTime', e.target.value)}
            />
          </div>
          <div className="col">
            <label>Servings</label>
            <input
              type="number"
              min="1"
              value={form.servings}
              onChange={(e) => updateField('servings', e.target.value)}
            />
          </div>
        </div>

        <label>
          Recipe image {existing?.imageUrl && '(upload to replace)'}
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
        />
        {existing?.imageUrl && !imageFile && (
          <img
            src={existing.imageUrl}
            alt=""
            className="preview"
          />
        )}

        <h3>Ingredients</h3>
        {form.ingredients.map((ing, i) => (
          <div className="row ing-row" key={i}>
            <input
              className="col"
              placeholder="Amount (e.g. 1 cup)"
              value={ing.amount}
              onChange={(e) =>
                updateIngredient(i, { amount: e.target.value })
              }
            />
            <input
              className="col grow"
              placeholder="Ingredient name"
              value={ing.name}
              onChange={(e) =>
                updateIngredient(i, { name: e.target.value })
              }
            />
            <button
              type="button"
              className="btn ghost small"
              onClick={() => removeIngredient(i)}
              disabled={form.ingredients.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn ghost" onClick={addIngredient}>
          + Add ingredient
        </button>

        <h3>Cooking steps</h3>
        {form.steps.map((step, i) => (
          <div className="row step-row" key={i}>
            <span className="step-num">{i + 1}.</span>
            <textarea
              className="grow"
              rows={2}
              placeholder={`Step ${i + 1}`}
              value={step}
              onChange={(e) => updateStep(i, e.target.value)}
            />
            <button
              type="button"
              className="btn ghost small"
              onClick={() => removeStep(i)}
              disabled={form.steps.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn ghost" onClick={addStep}>
          + Add step
        </button>

        <div className="actions">
          <button type="submit" className="btn primary" disabled={busy}>
            {busy
              ? 'Saving…'
              : mode === 'edit'
              ? 'Save changes'
              : 'Publish recipe'}
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => navigate(-1)}
            disabled={busy}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
