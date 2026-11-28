import React, { useState } from 'react';

interface Props {
  topics: string[];
  onSearch: (searchTerm: string, topic: string) => void;
}

export const QuizFilters: React.FC<Props> = ({ onSearch, topics }) => {
  const [text, setText] = useState('');
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(text, topic);
  };

  return (
    <form className="quiz-filters" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search for a quiz..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <select
        aria-label='Filter by topic'
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      >
        <option value="">All topics</option>
        {topics.map((topic) => (
          <option key={topic} value={topic}>
            {topic}
          </option>
        ))}
      </select>

      <button type="submit" className="btn btn-dark">Search</button>
    </form>
  );
};