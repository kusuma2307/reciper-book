import { Link } from 'react-router-dom';

export default function Logo({ as = 'link', to = '/' }) {
  const inner = (
    <>
      <span className="mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 2l1 10M8 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a7 7 0 014-6z" />
          <path d="M17 2l-1 10M16 2v10a2 2 0 002 2h1a2 2 0 002-2V9a7 7 0 00-4-6z" />
          <path d="M12 14v8" />
        </svg>
      </span>
      <span className="wordmark">Cookbook</span>
    </>
  );

  if (as === 'link') {
    return <Link to={to} className="brand-mark">{inner}</Link>;
  }
  return <span className="brand-mark">{inner}</span>;
}
