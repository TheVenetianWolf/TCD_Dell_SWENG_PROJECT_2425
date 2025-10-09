import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConfidenceScore from '../src/components/Score';

test('renders confidence score correctly', () => {
    const score = 85;

    render(<ConfidenceScore Score={score} />);

    const scoreElement = screen.getByTestId('confidence-score');
    const textElement = screen.getByTestId('confidence-text');

    expect(scoreElement).toBeInTheDocument();
    expect(scoreElement).toHaveTextContent(`${score}%`);
    expect(textElement).toBeInTheDocument();
    expect(textElement).toHaveTextContent('Confidence Level (based on review volume)');
});