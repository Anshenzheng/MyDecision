import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-logo">
          🎯 MyDecision
        </Link>
        
        <div className="navbar-links">
          <Link to="/" className={`navbar-link ${isActive('/') ? 'active' : ''}`}>
            首页
          </Link>
          
          {user ? (
            <>
              <Link to="/history" className={`navbar-link ${isActive('/history') ? 'active' : ''}`}>
                历史记录
              </Link>
              <Link to="/templates" className={`navbar-link ${isActive('/templates') ? 'active' : ''}`}>
                我的模板
              </Link>
              <div className="navbar-user">
                <span className="username">{user.username}</span>
                <button className="btn-logout" onClick={logout}>
                  退出
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={`navbar-link ${isActive('/login') ? 'active' : ''}`}>
                登录
              </Link>
              <Link to="/register" className={`navbar-link ${isActive('/register') ? 'active' : ''}`}>
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
