import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// Ensure TextEncoder/TextDecoder are available in jsdom for React Router
if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder;
}
