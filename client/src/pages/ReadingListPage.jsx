import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  const [message, setMessage] = useState('');

  async function requestBorrow(bookId) {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.assign('/login');
      return;
    }
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/borrow-requests`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookId }),
        },
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Borrow request failed');
      setMessage('Borrow request submitted.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="catalog-page">
      <div className="page-heading">
        <div><p className="eyebrow">Saved for later</p><h1>Reading list</h1></div>
        {readingList.length > 0 && <button type="button" onClick={clearList}>Clear all</button>}
      </div>
      {readingList.length === 0 ? (
        <div className="state">Your reading list is empty. <Link to="/">Browse books</Link></div>
      ) : (
        <div className="reading-list">
          {message && <div className="form-result" role="status">{message}</div>}
          {readingList.map((book) => (
            <article key={book.id} className="reading-list-item">
              <div><h2>{book.title}</h2><p>{book.author}</p></div>
              <div>
                <Link to={`/books/${book.id}`}>Details</Link>
                <button type="button" onClick={() => requestBorrow(book.id)}>Request borrow</button>
                <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
