import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './services/AuthContext';
import { LayoutProvider, useLayout } from './services/LayoutContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ComplianceListPage from './pages/ComplianceListPage';
import ComplianceDetailPage from './pages/ComplianceDetailPage';
import ComplianceCreateEditPage from './pages/ComplianceCreateEditPage';
import AnalyticsPage from './pages/AnalyticsPage';

const Layout = ({ children }) => {
  const { isSidebarOpen, isMobile } = useLayout();
  
  return (
    <div className="min-h-screen bg-page-bg transition-all duration-300">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#0a1628',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '600'
          },
          success: {
            iconTheme: {
              primary: '#c5a03c',
              secondary: '#fff',
            },
          },
          error: {
             iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          }
        }}
      />
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className={`flex-1 pt-24 p-4 sm:p-8 min-h-screen transition-all duration-300 
          ${isMobile ? 'ml-0' : (isSidebarOpen ? 'ml-72' : 'ml-24')}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LayoutProvider>
          <Router>
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<LoginPage />} />
              
              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Navigate to="/dashboard" replace />
                </ProtectedRoute>
              } />

              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout><DashboardPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/compliance" element={
                <ProtectedRoute>
                  <Layout><ComplianceListPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/compliance/new" element={
                <ProtectedRoute>
                  <Layout><ComplianceCreateEditPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/compliance/:id" element={
                <ProtectedRoute>
                  <Layout><ComplianceDetailPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/compliance/:id/edit" element={
                <ProtectedRoute>
                  <Layout><ComplianceCreateEditPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/analytics" element={
                <ProtectedRoute>
                  <Layout><AnalyticsPage /></Layout>
                </ProtectedRoute>
              } />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Router>
        </LayoutProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
