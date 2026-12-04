import { useCallback, useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/genres`)
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load genres');
        return response.json();
      })
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  const handleSearch = useCallback((value) => setSearch(value.trim()), []);

  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <div>
          <p className="eyebrow">Patron catalog</p>
          <h1>Discover a new read</h1>
        </div>
      </header>

      <section className="filters" aria-label="Catalog filters">
        <SearchBar onSearch={handleSearch} />
        <label>
          <span>Genre</span>
          <select value={genreId} onChange={(event) => setGenreId(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option value={genre.id} key={genre.id}>{genre.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </label>
      </section>

      <BookGrid genreId={genreId} search={search} sort={sort} />
    </main>
  );
}
