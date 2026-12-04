import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { readingList } = useReadingList();
  const token = localStorage.getItem('token');

  function logout() {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <Link className="brand" to="/">Library</Link>
      <div className="nav-links">
        <Link to="/">Catalog</Link>
        <Link to="/reading-list">Reading list ({readingList.length})</Link>
        <Link to="/booking">Book a space</Link>
        {token
          ? <button type="button" onClick={logout}>Logout</button>
          : <Link to="/login">Login</Link>}
      </div>
    </nav>
  );
}
