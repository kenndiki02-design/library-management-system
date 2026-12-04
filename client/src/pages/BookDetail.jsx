import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Unable to load book');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) return <main className="detail-page state">Loading book...</main>;
  if (error) return <main className="detail-page state error-state" role="alert">{error}</main>;
  if (!book) return <main className="detail-page state">Book not found.</main>;
  const inReadingList = readingList.some((item) => item.id === book.id);

  return (
    <main className="detail-page">
      <Link className="back-link" to="/">Back to catalog</Link>
      <article className="book-detail">
        <div className="detail-cover" aria-hidden="true">
          {book.title?.charAt(0)?.toUpperCase() || 'B'}
        </div>
        <div>
          <p className="eyebrow">{book.genre?.name || 'Uncategorized'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <dl className="detail-meta">
            <div><dt>ISBN</dt><dd>{book.isbn || 'N/A'}</dd></div>
            <div><dt>Published</dt><dd>{book.publishedYear || 'N/A'}</dd></div>
            <div><dt>Total copies</dt><dd>{book.copiesTotal ?? 0}</dd></div>
          </dl>
          <button
            className="primary-button"
            type="button"
            onClick={() => inReadingList ? removeBook(book.id) : addBook(book)}
          >
            {inReadingList ? 'Remove from reading list' : 'Add to reading list'}
          </button>
        </div>
      </article>
    </main>
  );
}
