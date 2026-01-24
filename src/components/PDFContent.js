import React, { useState } from 'react';
import './PDFContent.css';

function PDFContent({ pages, pdfInfo, onDownload }) {
  const [expandedPages, setExpandedPages] = useState(
    pages.reduce((acc, page) => ({ ...acc, [page.pageNumber]: true }), {})
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedPage, setCopiedPage] = useState(null);

  const togglePage = (pageNumber) => {
    setExpandedPages(prev => ({
      ...prev,
      [pageNumber]: !prev[pageNumber]
    }));
  };

  const expandAll = () => {
    setExpandedPages(pages.reduce((acc, page) => ({ ...acc, [page.pageNumber]: true }), {}));
  };

  const collapseAll = () => {
    setExpandedPages(pages.reduce((acc, page) => ({ ...acc, [page.pageNumber]: false }), {}));
  };

  const copyPageContent = async (content, pageNumber) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPage(pageNumber);
      setTimeout(() => setCopiedPage(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const highlightText = (text, query) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? <mark key={index} className="highlight">{part}</mark> : part
    );
  };

  const filteredPages = searchQuery 
    ? pages.filter(page => page.content.toLowerCase().includes(searchQuery.toLowerCase()))
    : pages;

  const totalWords = pages.reduce((acc, page) => 
    acc + page.content.split(/\s+/).filter(w => w).length, 0
  );

  return (
    <section className="pdf-content slide-up">
      {/* Header Section */}
      <div className="content-header">
        <div className="content-title">
          <h2>Extracted Content</h2>
          <div className="content-stats">
            <span className="stat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              {pdfInfo?.numPages} pages
            </span>
            <span className="stat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 7V4a2 2 0 0 1 2-2h8.5L20 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
                <polyline points="12 2 12 9 19 9" />
              </svg>
              {totalWords.toLocaleString()} words
            </span>
            <span className="stat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              {pdfInfo?.fileSize} KB
            </span>
          </div>
        </div>

        <div className="content-actions">
          <div className="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input 
              type="text"
              placeholder="Search text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => setSearchQuery('')}>
                ×
              </button>
            )}
          </div>
          
          <div className="action-buttons">
            <button className="action-btn secondary" onClick={expandAll} title="Expand all">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="7 13 12 18 17 13" />
                <polyline points="7 6 12 11 17 6" />
              </svg>
            </button>
            <button className="action-btn secondary" onClick={collapseAll} title="Collapse all">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="17 11 12 6 7 11" />
                <polyline points="17 18 12 13 7 18" />
              </svg>
            </button>
            <button className="action-btn primary" onClick={onDownload}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download TXT
            </button>
          </div>
        </div>
      </div>

      {/* Search Results Info */}
      {searchQuery && (
        <div className="search-info">
          Found in <strong>{filteredPages.length}</strong> of {pages.length} pages
        </div>
      )}

      {/* Pages Content */}
      <div className="pages-container">
        {filteredPages.map((page, index) => (
          <article 
            key={page.pageNumber} 
            className={`page-card ${expandedPages[page.pageNumber] ? 'expanded' : ''}`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="page-header" onClick={() => togglePage(page.pageNumber)}>
              <div className="page-number">
                <span className="number-badge">{page.pageNumber}</span>
                <span className="page-label">Page {page.pageNumber}</span>
              </div>
              
              <div className="page-actions">
                <button 
                  className={`copy-btn ${copiedPage === page.pageNumber ? 'copied' : ''}`}
                  onClick={(e) => { e.stopPropagation(); copyPageContent(page.content, page.pageNumber); }}
                  title="Copy page content"
                >
                  {copiedPage === page.pageNumber ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Copied
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
                
                <span className="expand-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </div>
            </div>
            
            {expandedPages[page.pageNumber] && (
              <div className="page-content">
                {page.paragraphs.map((paragraph, pIndex) => (
                  <p key={pIndex} className="content-paragraph">
                    {highlightText(paragraph, searchQuery)}
                  </p>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {filteredPages.length === 0 && searchQuery && (
        <div className="no-results">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
          <p>No results found for "<strong>{searchQuery}</strong>"</p>
          <button onClick={() => setSearchQuery('')}>Clear search</button>
        </div>
      )}
    </section>
  );
}

export default PDFContent;
