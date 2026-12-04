import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search, sort = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (genreId) params.set('genreId', String(genreId));
      if (search) params.set('search', search);

      try {
        const response = await fetch(`${API_URL}/books?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const payload = await response.json();
        setBooks(Array.isArray(payload) ? payload : payload.data || []);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Unable to load books');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    return [...books].sort((a, b) =>
      String(a[sort] || '').localeCompare(String(b[sort] || '')),
    );
  }, [books, sort]);

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="book-card skeleton" key={index}>
            <div className="skeleton-cover" />
            <div className="skeleton-line wide" />
            <div className="skeleton-line" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="state error-state" role="alert">{error}</div>;
  }

  if (sortedBooks.length === 0) {
    return <div className="state">No books found. Try a different search or genre.</div>;
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard book={book} key={book.id} />
      ))}
    </div>
  );
}
