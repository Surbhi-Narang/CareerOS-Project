import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ExternalLink, Youtube, FileText, GraduationCap } from 'lucide-react';
import resourcesData from '../../data/resources.json';

/**
 * ResourceLinks Tab Component (/interview-prep/resources)
 * Displays curated learning resources filtered by category and search text.
 */
export default function ResourceLinks() {
  const [resourceCategoryFilter, setResourceCategoryFilter] = useState('All');
  const [resourceSearch, setResourceSearch] = useState('');

  // Filter resources by selected category and search query
  const filteredResources = useMemo(() => {
    const query = resourceSearch.toLowerCase().trim();
    return resourcesData.filter((item) => {
      const matchesCat =
        resourceCategoryFilter === 'All' || item.category === resourceCategoryFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [resourceCategoryFilter, resourceSearch]);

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
              placeholder="Search resources by title or description..."
              value={resourceSearch}
              onChange={(e) => setResourceSearch(e.target.value)}
            />
          </div>

          <div className="filter-group-inline">
            <label className="filter-inline-label">Category:</label>
            <select
              className="filter-select"
              value={resourceCategoryFilter}
              onChange={(e) => setResourceCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="YouTube">YouTube</option>
              <option value="Article">Article</option>
              <option value="Course">Course</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resource Cards Grid */}
      {filteredResources.length === 0 ? (
        <div className="prep-empty-card text-center">
          <BookOpen size={40} className="empty-icon" />
          <h3>No resources match your query</h3>
          <p>Try adjusting category filters or search text.</p>
        </div>
      ) : (
        <div className="resources-grid">
          {filteredResources.map((res) => (
            <div key={res.id} className="resource-card">
              <div className="resource-card-top">
                <div className="res-icon-box">
                  {res.category === 'YouTube' ? (
                    <Youtube size={22} className="cat-icon-red" />
                  ) : res.category === 'Article' ? (
                    <FileText size={22} className="cat-icon-blue" />
                  ) : (
                    <GraduationCap size={22} className="cat-icon-purple" />
                  )}
                </div>
                <span className={`category-badge cat-${res.category.toLowerCase()}`}>
                  {res.category}
                </span>
              </div>

              <h3 className="resource-title">{res.title}</h3>
              <p className="resource-desc">{res.description}</p>

              <div className="resource-card-footer">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-resource-link"
                >
                  <span>Explore Resource</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
