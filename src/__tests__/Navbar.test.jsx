import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import { AuthContext } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';

function renderNavbar(authValue) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <NotificationProvider>
          <AuthContext.Provider value={authValue}>
            <Navbar />
          </AuthContext.Provider>
        </NotificationProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('Navbar component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('shows Sign In and hides Dashboard/Tracker when logged out', () => {
    renderNavbar({
      user: null,
      isAuthenticated: false,
      logout: jest.fn(),
    });

    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
    expect(screen.queryByText('Tracker')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Notifications')).not.toBeInTheDocument();
  });

  test('shows Dashboard, Jobs, and Tracker when logged in', () => {
    renderNavbar({
      user: {
        name: 'Aarav Sharma',
        email: 'aarav@careeros.ac.in',
        avatarUrl: 'https://example.com/avatar.png',
      },
      isAuthenticated: true,
      logout: jest.fn(),
    });

    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /jobs/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /tracker/i })).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /sign in/i })).not.toBeInTheDocument();
  });
});
