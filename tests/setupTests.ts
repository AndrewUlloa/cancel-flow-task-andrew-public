import '@testing-library/jest-dom';
import 'whatwg-fetch';

// Polyfill for MSW in Node environment
import { TextEncoder, TextDecoder } from 'util';
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;

// Only import MSW server if we're in a test environment that supports it
// MSW is optional and mainly used for integration tests
let server: any;
try {
  // Check if we're in a Node environment that supports MSW
  if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    const mswServer = require('./msw/server');
    server = mswServer.server;
  }
} catch (e) {
  // MSW may not be available in all test environments
  // This is fine - unit tests can mock Supabase directly
}

// Establish API mocking before all tests (if MSW is available)
if (server) {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

  // Reset any request handlers that we may add during the tests,
  // so they don't affect other tests
  afterEach(() => server.resetHandlers());

  // Clean up after the tests are finished
  afterAll(() => server.close());
}

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    const React = require('react');
    const { priority, fill, unoptimized, ...rest } = props;
    return React.createElement('img', rest);
  },
}));

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Supabase client to avoid loading ESM dependencies in tests
jest.mock('@/lib/supabase', () => {
  const mockQueryChain = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
    single: jest.fn(() => Promise.resolve({ data: null, error: null })),
  };

  return {
    supabase: {
      from: jest.fn(() => mockQueryChain),
    },
  };
});

// Mock sonner toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Stub scrollTo for jsdom
if (!window.scrollTo) {
  // @ts-ignore
  window.scrollTo = () => {};
}
