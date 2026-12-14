import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Code2, Search, ExternalLink, CheckSquare, Square, CheckCircle2 } from 'lucide-react';
import dsaSheetData from '../../data/dsaSheet.json';

/**
 * DsaSheet Tab Component (/interview-prep/dsa)
 * Displays DSA progress tracker and filterable problem table with localStorage-backed solved state.
 */
export default function DsaSheet() {
  // Read shared solved DSA state and toggle handler from parent InterviewPrep Outlet
  const { solvedDsaIds = [], toggleDsaSolved = () => {} } = useOutletContext() || {};

  const [dsaTopicFilter, setDsaTopicFilter] = useState('All');
  const [dsaDifficultyFilter, setDsaDifficultyFilter] = useState('All');
  const [dsaSearch, setDsaSearch] = useState('');

  // Extract unique DSA topics for dropdown filter
  const uniqueDsaTopics = useMemo(() => {
    return Array.from(new Set(dsaSheetData.map((d) => d.topic)));
  }, []);

  // Filter DSA problems by topic, difficulty, and search text
  const filteredDsaProblems = useMemo(() => {
    const query = dsaSearch.toLowerCase().trim();
    return dsaSheetData.filter((item) => {
      const matchesTopic = dsaTopicFilter === 'All' || item.topic === dsaTopicFilter;
      const matchesDiff = dsaDifficultyFilter === 'All' || item.difficulty === dsaDifficultyFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query);
      return matchesTopic && matchesDiff && matchesSearch;
    });
  }, [dsaTopicFilter, dsaDifficultyFilter, dsaSearch]);

  // Compute solved counts and progress bar percentage
  const dsaTotalCount = dsaSheetData.length;
  const dsaSolvedCount = solvedDsaIds.length;
  const dsaProgressPercent = Math.round((dsaSolvedCount / dsaTotalCount) * 100) || 0;

  return (
    <div className="prep-tab-content">
      {/* Progress Summary Card */}
      <div className="dsa-progress-card">
        <div className="progress-info">
          <div>
            <span className="progress-label font-bold">DSA SHEET PROGRESS</span>
            <h2 className="progress-title">
              {dsaSolvedCount} / {dsaTotalCount} Problems Solved ({dsaProgressPercent}%)
            </h2>
          </div>
          <div className="solved-badge">
            <CheckCircle2 size={16} /> {dsaSolvedCount} Solved
          </div>
        </div>

        <div className="dsa-progress-bar-bg">
          <div
            className="dsa-progress-bar-fill"
            style={{ width: `${dsaProgressPercent}%` }}
          />
        </div>
      </div>

      {/* Filter Controls */}
      <div className="prep-filter-card">
        <div className="filter-grid-3">
          <div className="filter-search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="filter-search-input"
              placeholder="Search problem title or topic..."
              value={dsaSearch}
              onChange={(e) => setDsaSearch(e.target.value)}
            />
          </div>

          <div className="filter-group-inline">
            <label className="filter-inline-label">Topic:</label>
            <select
              className="filter-select"
              value={dsaTopicFilter}
              onChange={(e) => setDsaTopicFilter(e.target.value)}
            >
              <option value="All">All Topics</option>
              {uniqueDsaTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group-inline">
            <label className="filter-inline-label">Difficulty:</label>
            <select
              className="filter-select"
              value={dsaDifficultyFilter}
              onChange={(e) => setDsaDifficultyFilter(e.target.value)}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>
      </div>

      {/* DSA Sheet Table */}
      {filteredDsaProblems.length === 0 ? (
        <div className="prep-empty-card text-center">
          <Code2 size={40} className="empty-icon" />
          <h3>No DSA problems match your filter</h3>
          <p>Clear difficulty or topic filters to view all coding problems.</p>
        </div>
      ) : (
        <div className="dsa-table-container">
          <table className="dsa-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Status</th>
                <th>Problem Title</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th style={{ width: '100px', textAlign: 'right' }}>Solve</th>
              </tr>
            </thead>
            <tbody>
              {filteredDsaProblems.map((prob) => {
                const isSolved = solvedDsaIds.includes(prob.id);
                return (
                  <tr key={prob.id} className={isSolved ? 'row-solved' : ''}>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => toggleDsaSolved(prob.id)}
                        className="checkbox-btn"
                        title={isSolved ? 'Mark as Unsolved' : 'Mark as Solved'}
                      >
                        {isSolved ? (
                          <CheckSquare size={20} className="checkbox-icon checked" />
                        ) : (
                          <Square size={20} className="checkbox-icon unchecked" />
                        )}
                      </button>
                    </td>
                    <td className="font-semibold text-primary-dark">
                      <span className={isSolved ? 'title-strikethrough' : ''}>
                        {prob.title}
                      </span>
                    </td>
                    <td>
                      <span className="topic-pill-tag">{prob.topic}</span>
                    </td>
                    <td>
                      <span className={`diff-badge diff-${prob.difficulty.toLowerCase()}`}>
                        {prob.difficulty}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <a
                        href={prob.leetcodeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-solve-sm"
                      >
                        <span>Solve</span>
                        <ExternalLink size={14} />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
