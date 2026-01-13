import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReasonStep from '@/components/cancellation/steps/ReasonStep';

// Mock toast
jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
  },
}));

describe('ReasonStep', () => {
  const mockOnReasonSelect = jest.fn();
  const mockOnAcceptOffer = jest.fn();
  const mockOnCompletionChange = jest.fn();

  const defaultProps = {
    selectedReason: null,
    onReasonSelect: mockOnReasonSelect,
    onAcceptOffer: mockOnAcceptOffer,
    onCompletionChange: mockOnCompletionChange,
    monthlyPrice: 2500, // $25.00
    isOfferDisabled: false,
    userHasFoundJob: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render reason options', () => {
    render(<ReasonStep {...defaultProps} />);

    expect(screen.getByText(/What's the main reason for cancelling/i)).toBeInTheDocument();
    expect(screen.getByText('Too expensive')).toBeInTheDocument();
    expect(screen.getByText('Platform not helpful')).toBeInTheDocument();
    expect(screen.getByText('Not enough relevant jobs')).toBeInTheDocument();
    expect(screen.getByText('Decided not to move')).toBeInTheDocument();
    expect(screen.getByText('Other')).toBeInTheDocument();
  });

  it('should call onReasonSelect when a reason is clicked', async () => {
    render(<ReasonStep {...defaultProps} />);

    const reasonOption = screen.getByText('Too expensive');
    await userEvent.click(reasonOption);

    await waitFor(() => {
      expect(mockOnReasonSelect).toHaveBeenCalledWith('Too expensive', '');
    });
  });

  it('should show discount offer button when user has not found job', () => {
    render(<ReasonStep {...defaultProps} userHasFoundJob={false} />);

    expect(screen.getByRole('button', { name: /Get 50% off/i })).toBeInTheDocument();
  });

  it('should not show discount offer button when user has found job', () => {
    render(<ReasonStep {...defaultProps} userHasFoundJob={true} />);

    expect(screen.queryByRole('button', { name: /Get 50% off/i })).not.toBeInTheDocument();
  });

  it('should disable discount offer button when isOfferDisabled is true', () => {
    render(<ReasonStep {...defaultProps} isOfferDisabled={true} userHasFoundJob={false} />);

    const offerButton = screen.getByRole('button', { name: /Get 50% off/i });
    expect(offerButton).toBeDisabled();
  });

  it('should call onAcceptOffer when discount button is clicked with reason selected', async () => {
    render(<ReasonStep {...defaultProps} selectedReason="Too expensive" userHasFoundJob={false} />);

    const offerButton = screen.getByRole('button', { name: /Get 50% off/i });
    await userEvent.click(offerButton);

    await waitFor(() => {
      expect(mockOnAcceptOffer).toHaveBeenCalled();
    });
  });

  // Detail field rendering and completion logic are covered implicitly in integration tests;
  // here we focus on selection and CTA wiring to keep the test resilient to copy changes.
});
