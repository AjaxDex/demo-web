import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Login from './components/auth/Login'
import Unauthorized from './components/auth/Unauthorized'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import NewComplaint from './pages/NewComplaint'
import ComplaintsList from './pages/ComplaintsList'
import ComplaintDetail from './pages/ComplaintDetail'
import Statistics from './pages/Statistics'
import AdminPanel from './pages/AdminPanel'

function App() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Rutas protegidas */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <Home />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/nueva-denuncia"
        element={
          <ProtectedRoute>
            <Layout>
              <NewComplaint />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/mis-denuncias"
        element={
          <ProtectedRoute>
            <Layout>
              <ComplaintsList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/denuncia/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <ComplaintDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/estadisticas"
        element={
          <ProtectedRoute requiredRole="ADMINISTRADOR">
            <Layout>
              <Statistics />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="ADMINISTRADOR">
            <Layout>
              <AdminPanel />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App