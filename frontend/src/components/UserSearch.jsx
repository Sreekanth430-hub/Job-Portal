import { useState } from 'react';
import { getErrorMessage } from '../services/api.js';
import { messagingService } from '../services/messagingService.js';

export function UserSearch({ onStartChat, disabled }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!query.trim()) {
      setResults([]);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await messagingService.searchJobSeekers({
        query: query.trim(),
        limit: 8
      });

      setResults(response);
    } catch (searchError) {
      setError(getErrorMessage(searchError));
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="panel user-search-panel">
      <h3>Find Job Seekers</h3>
      <form className="user-search-form" onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or email"
          disabled={disabled}
        />
        <button className="btn btn-secondary" type="submit" disabled={disabled || loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {results.length > 0 && (
        <ul className="user-search-results">
          {results.map((user) => (
            <li key={user.id} className="user-search-item">
              <div>
                <p className="conversation-name">{user.full_name}</p>
                <p className="muted">{user.email}</p>
              </div>
              <button className="btn btn-ghost" type="button" onClick={() => onStartChat(user)}>
                Start Chat
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
