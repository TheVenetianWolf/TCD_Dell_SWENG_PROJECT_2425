import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'; 
import SentimentWheel from "../src/components/SentimentWheel";


test("renders sentiment score correctly", async () => {
  render(<SentimentWheel percentage={85} />);
  const textElement = screen.getByTestId('sentimental-wheel');
  expect(textElement).toBeInTheDocument();
  expect(textElement).toHaveTextContent('85%');
});