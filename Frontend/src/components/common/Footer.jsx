import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const location = useLocation();

  // ✅ Full footer sirf in pages pe
  const fullFooterPaths = [
    '/dashboard',
    '/recruiter/dashboard',
    '/'
  ];

  const showFullFooter = fullFooterPaths.includes(location.pathname);
  const currentYear = new Date().getFullYear();

  // ============================================
  // MINIMAL FOOTER (Baaki sab pages pe)
  // ============================================
  if (!showFullFooter) {
    return (
      <footer className="footer footer-minimal">
        <div className="footer-minimal-container">
          <p>© {currentYear} ResuMatch AI. All rights reserved.</p>
        </div>
      </footer>
    );
  }

  // ============================================
  // FULL FOOTER (Dashboard pe)
  // ============================================
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Column 1: Brand */}
        <div className="footer-column">
          <div className="footer-brand">
            <span className="footer-logo">
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 60 60" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg" 
                style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }}
              >
                <rect x="8" y="8" width="24" height="32" fill="#4fc3f7" rx="3"/>
                <line x1="13" y1="16" x2="27" y2="16" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
                <line x1="13" y1="22" x2="27" y2="22" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
                <line x1="13" y1="28" x2="22" y2="28" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="42" cy="30" r="14" fill="none" stroke="#10b981" strokeWidth="3"/>
                <circle cx="42" cy="30" r="7" fill="none" stroke="#10b981" strokeWidth="2"/>
                <circle cx="42" cy="30" r="3" fill="#10b981"/>
              </svg>
              ResuMatch <span style={{ color: '#4fc3f7' }}>AI</span>
            </span>
          </div>
          <p className="footer-description">
            AI-powered platform to analyze resumes, match jobs, and accelerate your career growth.
          </p>
          <div className="footer-socials">
            <a href="#" aria-label="GitHub" className="social-icon">🐙</a>
            <a href="#" aria-label="Twitter" className="social-icon">🐦</a>
            <a href="#" aria-label="LinkedIn" className="social-icon">💼</a>
            <a href="#" aria-label="Email" className="social-icon">📧</a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="footer-column">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/jobs">Browse Jobs</Link></li>
            <li><Link to="/resume">Upload Resume</Link></li>
            <li><Link to="/saved">Saved Jobs</Link></li>
            <li><Link to="/profile">My Profile</Link></li>
          </ul>
        </div>

        {/* Column 3: Features */}
        <div className="footer-column">
          <h4 className="footer-heading">Features</h4>
          <ul className="footer-links">
            <li><Link to="/interview-prep">AI Interview Prep</Link></li>
            <li><Link to="/cover-letter">Cover Letter Generator</Link></li>
            <li><Link to="/analytics">Analytics</Link></li>
            <li><Link to="/updates">Updates & Alerts</Link></li>
          </ul>
        </div>

        {/* Column 4: Company */}
        <div className="footer-column">
          <h4 className="footer-heading">Company</h4>
          <ul className="footer-links">
            <li><a href="#">About Us</a></li>
            <li><a href="#">Contact</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {currentYear} ResuMatch AI. All rights reserved.</p>
        <p className="footer-built">
          Built with <span className="footer-heart">❤️</span> using React • Node.js • Groq AI
        </p>
      </div>
    </footer>
  );
};

export default Footer;