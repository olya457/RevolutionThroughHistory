/**
 * @format
 */

import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import App from '../App';

test('renders correctly', async () => {
  jest.useFakeTimers();
  let renderer: ReactTestRenderer.ReactTestRenderer | null = null;

  await act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  await act(async () => {
    renderer?.unmount();
  });

  jest.clearAllTimers();
  jest.useRealTimers();
});
