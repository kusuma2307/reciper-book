import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { seedRecipesForUser } from '../firebase/seed';
import { seedRecipes } from '../data/seedRecipes';
import Icon from '../components/Icon';

export default function Admin() {
  const { user } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const handleSeed = async () => {
    setBusy(true);
    setResult(null);
    try {
      const res = await seedRecipesForUser(user);
      setResult(res);
      if (res.skipped) {
        toast.info('Already seeded', 'These recipes exist for your account.');
      } else {
        toast.success(`${res.added} recipes added`, 'Head to Home or My Recipes to see them.');
      }
    } catch (err) {
      toast.error('Seeding failed', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '2rem auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div className="caption" style={{ marginBottom: '0.5rem' }}>ADMIN · DEV TOOLS</div>
        <h1 style={{ fontSize: '2.5rem' }}>Seed Indian recipes</h1>
        <p className="muted" style={{ marginTop: '0.5rem', fontSize: '1.0625rem', lineHeight: 1.55 }}>
          One-click bootstrap — adds 12 authentic Indian recipes to Firestore,
          all owned by you. Useful when you're demoing the app empty-handed.
        </p>
      </div>

      <div style={{
        background: 'var(--color-ivory)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--r-lg)',
        padding: '2rem',
        marginBottom: '1.5rem',
      }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>What gets added</h3>
        <ul style={{
          margin: 0,
          paddingLeft: '1.25rem',
          color: 'var(--color-slate)',
          lineHeight: 1.8,
          columns: 2,
          columnGap: '2rem',
        }}>
          {seedRecipes.map((r) => (
            <li key={r.title}>
              <strong style={{ color: 'var(--color-charcoal)' }}>{r.title}</strong>
              <span className="muted" style={{ fontSize: '0.8125rem' }}> · {r.category} · {r.totalTime} min</span>
            </li>
          ))}
        </ul>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <button type="button" className="btn primary" onClick={handleSeed} disabled={busy}>
          {busy ? 'Seeding…' : (
            <>
              <Icon name="sparkles" size={16} />
              Seed 12 recipes
            </>
          )}
        </button>
        <span className="muted" style={{ fontSize: '0.875rem' }}>
          Signed in as {user?.displayName || user?.email}
        </span>
      </div>

      {result && !result.skipped && (
        <p style={{
          marginTop: '1.5rem',
          padding: '1rem 1.25rem',
          background: '#4A7C591A',
          borderLeft: '4px solid var(--color-success)',
          borderRadius: 'var(--r-md)',
          color: 'var(--color-charcoal)',
          fontSize: '0.9375rem',
        }}>
          ✓ Added {result.added} recipes to your account.
        </p>
      )}
    </div>
  );
}
