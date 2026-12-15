import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import { AuthContext } from '../context/AuthContext';

describe('ProtectedRoute component', () => {
  test('redirects to /signin when user is logged out', () => {
    render(
      <AuthContext.Provider value={{ user: null, isAuthenticated: false }}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Protected Dashboard Content</div>
                </ProtectedRoute>
              }
            />
            <Route path="/signin" element={<div>Sign In Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText('Sign In Screen')).toBeInTheDocument();
    expect(screen.queryByText('Protected Dashboard Content')).not.toBeInTheDocument();
  });

  test('renders protected children when user is authenticated', () => {
    render(
      <AuthContext.Provider value={{ user: { name: 'Aarav' }, isAuthenticated: true }}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Protected Dashboard Content</div>
                </ProtectedRoute>
              }
            />
            <Route path="/signin" element={<div>Sign In Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText('Protected Dashboard Content')).toBeInTheDocument();
    expect(screen.queryByText('Sign In Screen')).not.toBeInTheDocument();
  });
});
