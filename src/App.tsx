import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { LoanEligibilityChecker } from './components/LoanEligibilityChecker';
import { SignOutButton } from './SignOutButton';
import { useAuth } from './contexts/AuthContext';
import Dashboard from './components/Dashboard';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import AuthPage from './pages/AuthPage';

export default function App() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Protected route component
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-right" richColors />
      {isAuthenticated && (
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-gray-800">Smart Loan</h2>
              <span className="text-xs text-gray-500">Making loans more accessible with AI insights</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">
              Welcome, <span className="font-semibold">{user?.name}</span>
            </span>
            <SignOutButton />
          </div>
        </header>
      )}
      <main className="flex-1 p-6">
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={
              !isAuthenticated ? <AuthPage /> : <Navigate to="/" replace />
            }
          />
          
          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          
          <Route path="/eligibility" element={
            <ProtectedRoute>
              <div className="max-w-7xl mx-auto">
                <div className="mb-8 text-center">
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">
                    AI-Powered Loan Eligibility Assessment
                  </h1>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Get instant loan approval predictions with explainable AI insights
                  </p>
                </div>
                <LoanEligibilityChecker />
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/simulator" element={
            <ProtectedRoute>
              <div className="max-w-7xl mx-auto">
                <WhatIfSimulator 
                  onSimulate={() => {}}
                  isLoading={false}
                  currentApplication={null}
                />
              </div>
            </ProtectedRoute>
          } />
          
          {/* Redirect to login for any other route; root will show login when not authenticated */}
          <Route
            path="*"
            element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
          />
        </Routes>
      </main>
    </div>
  );
}
