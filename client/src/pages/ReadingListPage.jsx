import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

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
          {readingList.map((book) => (
            <article key={book.id} className="reading-list-item">
              <div><h2>{book.title}</h2><p>{book.author}</p></div>
              <div>
                <Link to={`/books/${book.id}`}>Details</Link>
                <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
