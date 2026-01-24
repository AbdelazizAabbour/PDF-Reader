import React from 'react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <span className="footer-logo">PDF Reader</span>
          <p>Extract text from PDFs beautifully and effortlessly.</p>
        </div>
        
        <div className="footer-info">
          <div className="footer-links">
            <a href="#privacy">Privacy</a>
            <span className="divider">•</span>
            <a href="#terms">Terms</a>
            <span className="divider">•</span>
            <a href="#contact">Contact</a>
          </div>
          <p className="copyright">2025 PDF Reader. All files are processed locally in your browser.</p>
        </div>
      </div>
      
      <div className="footer-decoration">
        <div className="footer-line"></div>
      </div>
    </footer>
  );
}

export default Footer;
