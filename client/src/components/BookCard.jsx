import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <div className="book-cover" aria-hidden="true">
        <span>{book.title?.charAt(0)?.toUpperCase() || 'B'}</span>
      </div>
      <div className="book-card-body">
        <p className="genre-name">{book.genre?.name || 'Uncategorized'}</p>
        <h2>{book.title}</h2>
        <p className="author">by {book.author}</p>
        <p className="copies">
          {book.copiesAvailable ?? book.copiesTotal ?? 0} copies available
        </p>
        <Link className="details-link" to={`/books/${book.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
