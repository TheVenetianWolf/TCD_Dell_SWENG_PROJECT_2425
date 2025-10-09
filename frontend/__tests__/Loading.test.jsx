import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Loading } from '../src/components/Loading';

test('renders loading indicator and text correctly', () => {
  const text = 'Loading...';
  const speed = 2;

  render(<Loading text={text} speed={speed} />);

  const loadingIndicator = screen.getByTestId('loading-indicator');
  const loadingText = screen.getByTestId('loading-text');

  expect(loadingIndicator).toBeInTheDocument();
  expect(loadingText).toBeInTheDocument();
  expect(loadingText).toHaveTextContent(text);
});