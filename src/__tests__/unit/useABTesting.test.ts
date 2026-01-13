import { renderHook, waitFor } from '@testing-library/react';
import { useABTesting, clearVariantAssignment, setVariantAssignment } from '@/hooks/useABTesting';

describe('useABTesting', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should assign variant A deterministically for even hash', async () => {
    // User ID that hashes to an even number
    const userId = 'test-user-a';
    const { result } = renderHook(() => useABTesting(userId));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.variant).toBe('A');
  });

  it('should assign variant B deterministically for odd hash', async () => {
    // User ID that hashes to an odd number
    const userId = 'test-user-b';
    const { result } = renderHook(() => useABTesting(userId));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.variant).toBe('B');
  });

  it('should persist variant in localStorage', async () => {
    const userId = 'test-user-persist';
    const { result } = renderHook(() => useABTesting(userId));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    const stored = localStorage.getItem(`cancellation_variant_${userId}`);
    expect(stored).toBe(result.current.variant);
  });

  it('should reuse stored variant from localStorage', async () => {
    const userId = 'test-user-reuse';
    setVariantAssignment(userId, 'B');

    const { result } = renderHook(() => useABTesting(userId));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.variant).toBe('B');
  });

  it('should return variant A as default for empty userId', async () => {
    const { result } = renderHook(() => useABTesting(''));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.variant).toBe('A');
  });

  it('should clear variant assignment', () => {
    const userId = 'test-user-clear';
    setVariantAssignment(userId, 'B');
    clearVariantAssignment(userId);

    expect(localStorage.getItem(`cancellation_variant_${userId}`)).toBeNull();
  });

  it('should assign same variant for same user ID consistently', async () => {
    const userId = 'test-user-consistent';
    
    const { result: result1 } = renderHook(() => useABTesting(userId));
    await waitFor(() => {
      expect(result1.current.isLoading).toBe(false);
    });

    const variant1 = result1.current.variant;
    clearVariantAssignment(userId);

    const { result: result2 } = renderHook(() => useABTesting(userId));
    await waitFor(() => {
      expect(result2.current.isLoading).toBe(false);
    });
    
    expect(result2.current.variant).toBe(variant1);
  });
});
