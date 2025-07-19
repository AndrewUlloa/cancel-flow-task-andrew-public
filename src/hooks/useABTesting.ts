import { useState, useEffect } from 'react';

export type Variant = 'A' | 'B';

interface ABTestingState {
  variant: Variant;
  isLoading: boolean;
}

// Simple hash function for deterministic variant assignment
const hashUserId = (userId: string): number => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

// Deterministic variant assignment based on user ID
const getVariantFromUserId = (userId: string): Variant => {
  const hash = hashUserId(userId);
  return hash % 2 === 0 ? 'A' : 'B';
};

export const useABTesting = (userId: string): ABTestingState => {
  const [state, setState] = useState<ABTestingState>({
    variant: 'A', // Default fallback
    isLoading: true
  });

  useEffect(() => {
    if (!userId) {
      setState({ variant: 'A', isLoading: false });
      return;
    }

    // Check if variant is already stored in localStorage
    const storageKey = `cancellation_variant_${userId}`;
    const storedVariant = localStorage.getItem(storageKey) as Variant | null;

    if (storedVariant && (storedVariant === 'A' || storedVariant === 'B')) {
      // Use stored variant
      setState({ variant: storedVariant, isLoading: false });
    } else {
      // Generate deterministic variant and store it
      const determinedVariant = getVariantFromUserId(userId);
      localStorage.setItem(storageKey, determinedVariant);
      setState({ variant: determinedVariant, isLoading: false });
    }
  }, [userId]);

  return state;
};

// Utility function to clear variant assignment (for testing purposes)
export const clearVariantAssignment = (userId: string): void => {
  const storageKey = `cancellation_variant_${userId}`;
  localStorage.removeItem(storageKey);
};

// Utility function to manually set variant (for testing purposes)
export const setVariantAssignment = (userId: string, variant: Variant): void => {
  const storageKey = `cancellation_variant_${userId}`;
  localStorage.setItem(storageKey, variant);
}; 