import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InitialStep from '@/components/cancellation/steps/InitialStep';

describe('InitialStep', () => {
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render heading text', () => {
    render(<InitialStep onNext={mockOnNext} />);

    expect(screen.getByText(/Hey mate/i)).toBeInTheDocument();
    expect(screen.getByText(/Have you found a job yet/i)).toBeInTheDocument();
  });

  it('should render both action buttons', () => {
    render(<InitialStep onNext={mockOnNext} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it('should call onNext with true when "Yes" button is clicked', async () => {
    render(<InitialStep onNext={mockOnNext} />);

    const yesButton = screen.getAllByRole('button').at(0)!;
    await userEvent.click(yesButton);

    expect(mockOnNext).toHaveBeenCalledWith(true);
  });

  it('should call onNext with false when "Not yet" button is clicked', async () => {
    render(<InitialStep onNext={mockOnNext} />);

    const notYetButton = screen.getAllByRole('button').at(1)!;
    await userEvent.click(notYetButton);

    expect(mockOnNext).toHaveBeenCalledWith(false);
  });

  it('should render image on mobile', () => {
    // Mock window.matchMedia for mobile viewport
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(max-width: 640px)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    render(<InitialStep onNext={mockOnNext} />);

    const image = screen.getByAltText('Empire State Building');
    expect(image).toBeInTheDocument();
  });
});
