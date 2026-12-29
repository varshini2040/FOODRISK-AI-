import { FaBrain, FaRegUserCircle } from '../components/icons.js';

export default function Navbar({ page, setPage }) {
  const navItems = [
    ['home', 'Home'],
    ['predict', 'Predict Risk'],
    ['dashboard', 'Dashboard'],
    ['history', 'History'],
    ['about', 'About']
  ];

  return (
    <header className="header">
      <button className="logo" onClick={() => setPage('home')}>
        <FaBrain />
        <span>FoodRisk AI</span>
      </button>
      <nav>
        {navItems.map(([key, label]) => (
          <button key={key} className={page === key ? 'active' : ''} onClick={() => setPage(key)}>
            {label}
          </button>
        ))}
      </nav>
      <button className="profile" aria-label="Profile">
        <FaRegUserCircle />
      </button>
    </header>
  );
}
