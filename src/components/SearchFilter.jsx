const CATEGORIES = ['', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Drink'];
const CUISINES = ['', 'Italian', 'Indian', 'Mexican', 'Chinese', 'Japanese', 'American', 'Mediterranean', 'Thai', 'Other'];
const DIFFICULTIES = ['', 'easy', 'medium', 'hard'];

export default function SearchFilter({ filters, setFilters }) {
  const update = (patch) => setFilters({ ...filters, ...patch });

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search by name or ingredient…"
        value={filters.q}
        onChange={(e) => update({ q: e.target.value })}
      />
      <select
        value={filters.category}
        onChange={(e) => update({ category: e.target.value })}
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c || 'All categories'}
          </option>
        ))}
      </select>
      <select
        value={filters.cuisine}
        onChange={(e) => update({ cuisine: e.target.value })}
      >
        {CUISINES.map((c) => (
          <option key={c} value={c}>
            {c || 'All cuisines'}
          </option>
        ))}
      </select>
      <select
        value={filters.difficulty}
        onChange={(e) => update({ difficulty: e.target.value })}
      >
        {DIFFICULTIES.map((d) => (
          <option key={d} value={d}>
            {d ? d[0].toUpperCase() + d.slice(1) : 'Any difficulty'}
          </option>
        ))}
      </select>
    </div>
  );
}

export { CATEGORIES, CUISINES, DIFFICULTIES };
