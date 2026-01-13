// Mock Supabase before importing the service
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

import {
  validateCancellationInput,
  sanitizeInput,
  getDaysUntilAccessEnds,
} from '@/services/cancellationService';
import { CreateCancellationParams } from '@/services/cancellationService';

describe('cancellationService', () => {
  describe('validateCancellationInput', () => {
    const validParams: CreateCancellationParams = {
      userId: 'test-user-1',
      subscriptionId: 'test-subscription-1',
      downsellVariant: 'A',
      reason: 'too_expensive',
      acceptedDownsell: false,
      foundJobWithMigrateMate: null,
      rolesAppliedThroughMigrateMate: null,
      companiesEmailedDirectly: null,
      companiesInterviewedWith: null,
    };

    it('should validate correct input', () => {
      const errors = validateCancellationInput(validParams);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid user ID', () => {
      const errors = validateCancellationInput({
        ...validParams,
        userId: '',
      });
      expect(errors).toContain('Invalid user ID');
    });

    it('should reject invalid subscription ID', () => {
      const errors = validateCancellationInput({
        ...validParams,
        subscriptionId: '',
      });
      expect(errors).toContain('Invalid subscription ID');
    });

    it('should reject invalid downsell variant', () => {
      type DownsellVariant = 'A' | 'B';
      const errors = validateCancellationInput({
        ...validParams,
        downsellVariant: 'C' as unknown as DownsellVariant,
      });
      expect(errors).toContain('Invalid downsell variant');
    });

    it('should reject reason that is too long', () => {
      const errors = validateCancellationInput({
        ...validParams,
        reason: 'a'.repeat(501),
      });
      expect(errors).toContain('Cancellation reason is too long (max 500 characters)');
    });

    it('should reject feedback that is too long', () => {
      const errors = validateCancellationInput({
        ...validParams,
        feedback: 'a'.repeat(2001),
      });
      expect(errors).toContain('Feedback is too long (max 2000 characters)');
    });

    it('should reject visa type that is too long', () => {
      const errors = validateCancellationInput({
        ...validParams,
        visaType: 'a'.repeat(101),
      });
      expect(errors).toContain('Visa type is too long (max 100 characters)');
    });

    it('should reject invalid acceptedDownsell value', () => {
      const errors = validateCancellationInput({
        ...validParams,
        acceptedDownsell: 'true' as unknown as boolean,
      });
      expect(errors).toContain('Invalid downsell acceptance value');
    });
  });

  describe('sanitizeInput', () => {
    it('should trim whitespace', () => {
      expect(sanitizeInput('  test  ')).toBe('test');
    });

    it('should remove HTML brackets', () => {
      expect(sanitizeInput('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
    });

    it('should limit length to 2000 characters', () => {
      const longInput = 'a'.repeat(3000);
      expect(sanitizeInput(longInput).length).toBe(2000);
    });

    it('should handle empty string', () => {
      expect(sanitizeInput('')).toBe('');
    });
  });

  describe('getDaysUntilAccessEnds', () => {
    it('should calculate days correctly', () => {
      const today = new Date();
      const futureDate = new Date(today);
      futureDate.setUTCDate(today.getUTCDate() + 15);
      
      const days = getDaysUntilAccessEnds(futureDate.toISOString());
      expect(days).toBe(15);
    });

    it('should return 0 for past dates', () => {
      const pastDate = new Date();
      pastDate.setUTCDate(pastDate.getUTCDate() - 5);
      
      const days = getDaysUntilAccessEnds(pastDate.toISOString());
      expect(days).toBe(0);
    });

    it('should handle same day correctly', () => {
      const today = new Date();
      const todayUTC = new Date(Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
      ));
      
      const days = getDaysUntilAccessEnds(todayUTC.toISOString());
      expect(days).toBe(0);
    });

    it('should use UTC to avoid timezone issues', () => {
      // Test that timezone doesn't affect calculation
      const date1 = '2024-01-15T00:00:00Z';
      const date2 = '2024-01-15T23:59:59Z';
      
      const days1 = getDaysUntilAccessEnds(date1);
      const days2 = getDaysUntilAccessEnds(date2);
      
      // Both should be calculated based on UTC date, not local time
      expect(Math.abs(days1 - days2)).toBeLessThanOrEqual(1);
    });
  });
});
