import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SignUp from '../pages/Auth/SignUp';
import { AuthContext } from '../context/AuthContext';

function renderSignUp() {
  return render(
    <AuthContext.Provider value={{ signup: jest.fn() }}>
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('SignUp validation', () => {
  test('shows validation errors for empty fields and mismatched passwords', () => {
    renderSignUp();

    const fullNameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    expect(submitButton).toBeDisabled();

    // Blur empty fields to trigger required validation messages
    fireEvent.blur(fullNameInput);
    fireEvent.blur(emailInput);
    fireEvent.blur(passwordInput);
    fireEvent.blur(confirmPasswordInput);

    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(screen.getByText('Confirm password is required.')).toBeInTheDocument();

    // Enter valid password and mismatched confirm password
    fireEvent.change(passwordInput, { target: { value: 'Password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'Mismatch123' } });
    fireEvent.blur(confirmPasswordInput);

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
  });
});
