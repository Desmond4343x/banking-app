import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

beforeEach(() => localStorage.clear());

test('renders the Silverstone app shell and overview', () => {
  render(<App />);
  expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /money moves better when everything feels clear/i })).toBeInTheDocument();
});

test('keeps the session when the brand link is used', () => {
  localStorage.setItem('token', 'demo-token');
  render(<App />);

  expect(screen.queryByRole('link', { name: /overview/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: /silverstone private banking/i }));

  expect(localStorage.getItem('token')).toBe('demo-token');
  expect(screen.getByRole('link', { name: /sign out/i })).toBeInTheDocument();
});

test('sign out clears the session and returns to overview', () => {
  localStorage.setItem('token', 'demo-token');
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: /sign out/i }));

  expect(localStorage.getItem('token')).toBeNull();
  expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /overview/i })).toBeInTheDocument();
});
