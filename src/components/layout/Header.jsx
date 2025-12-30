import { useState } from 'react';
import { Menu, X, LogOut, User, Settings } from 'lucide-react';
import { useAuth, ROLES } from '../../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Inicio', public: true },
    { path: '/mis-denuncias', label: 'Mis Denuncias', public: false },
    { path: '/nueva-denuncia', label: 'Nueva Denuncia', public: false },
    { path: '/estadisticas', label: 'Estadísticas', adminOnly: true },
    { path: '/admin', label: 'Administración', adminOnly: true }
  ];

  const filteredNavItems = navItems.filter(item => {
    if (item.public) return true;
    if (item.adminOnly && !isAdmin()) return false;
    return true;
  });

  const isActive = (path) => location.pathname === path;

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-flex">
          <div className="logo-container">
            <div className="logo-icon">
              <Settings style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} />
            </div>
            <div className="logo-text">
              <h1>Denuncias Ciudadanas</h1>
              <p>Sistema de Gestión</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="nav-desktop">
            {filteredNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-button ${isActive(item.path) ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* User Menu */}
          {user && (
            <div className="user-menu">
              <div className="user-info">
                <User size={16} />
                <span className="user-name">{user.nombre}</span>
                <span className="user-role">({user.role})</span>
              </div>
              <button onClick={handleLogout} className="logout-button" title="Cerrar sesión">
                <LogOut size={16} />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="mobile-menu">
            <nav className="mobile-nav">
              {filteredNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`mobile-nav-button ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {user && (
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="mobile-nav-button logout-mobile"
                >
                  Cerrar Sesión
                </button>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;