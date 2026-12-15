import React, { useState, useMemo } from 'react';
import { HelpCircle, Search, Building, RotateCcw } from 'lucide-react';
import questionsData from '../../data/questions.json';

/**
 * Memoized QuestionCard list item to avoid re-rendering unchanged cards.
 */
const QuestionCard = React.memo(function QuestionCard({ item }) {
  return (
    <div className="question-card">
      <div className="question-card-header">
        <span className="question-company-badge">
          <Building size={14} /> {item.company}
        </span>
        <span className={`diff-badge diff-${item.difficulty.toLowerCase()}`}>
          {item.difficulty}
        </span>
      </div>

      <h3 className="question-text">{item.question}</h3>

      <div className="question-card-footer">
        <span className="topic-pill-tag">{item.topic}</span>
      </div>
    </div>
  );
});

/**
 * CompanyQuestions Tab Component (/interview-prep/questions)
 * Displays searchable, company-filterable technical interview questions.
 */
export default function CompanyQuestions() {
  const [companyFilter, setCompanyFilter] = useState('All');
  const [questionSearch, setQuestionSearch] = useState('');

  // Extract unique company names for the dropdown filter
  const uniqueCompanies = useMemo(() => {
    return Array.from(new Set(questionsData.map((q) => q.company)));
  }, []);

  // Filter questions by selected company and search text
  const filteredQuestions = useMemo(() => {
    const query = questionSearch.toLowerCase().trim();
    return questionsData.filter((item) => {
      const matchesCompany = companyFilter === 'All' || item.company === companyFilter;
      const matchesSearch =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query) ||
        item.company.toLowerCase().includes(query);
      return matchesCompany && matchesSearch;
    });
  }, [companyFilter, questionSearch]);

  return (
    <div className="prep-tab-content">
      {/* Filter Bar */}
      <div className="prep-filter-card">
        <div className="filter-grid-2">
          <div className="filter-search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="filter-search-input"
              placeholder="Search questions by topic, keyword, or company..."
              value={questionSearch}
              onChange={(e) => setQuestionSearch(e.target.value)}
            />
          </div>

          <div className="filter-group-inline">
            <label className="filter-inline-label">Company:</label>
            <select
              className="filter-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="All">All Companies ({uniqueCompanies.length})</option>
              {uniqueCompanies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {(companyFilter !== 'All' || questionSearch) && (
              <button
                type="button"
                onClick={() => {
                  setCompanyFilter('All');
                  setQuestionSearch('');
                }}
                className="btn btn-outline btn-reset-sm"
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Cards Grid */}
      {filteredQuestions.length === 0 ? (
        <div className="prep-empty-card text-center">
          <HelpCircle size={40} className="empty-icon" />
          <h3>No questions match your filter</h3>
          <p>Try resetting company filter or search terms.</p>
        </div>
      ) : (
        <div className="questions-grid">
          {filteredQuestions.map((item) => (
            <QuestionCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
