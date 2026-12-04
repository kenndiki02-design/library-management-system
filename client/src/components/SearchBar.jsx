import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(value);
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [value, onSearch]);

  return (
    <label className="search-bar">
      <span className="sr-only">Search title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or author..."
      />
    </label>
  );
}
