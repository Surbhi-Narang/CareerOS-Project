import { useState, useEffect, useCallback } from 'react';

// Shared in-memory cache so Jobs and JobDetail do not fetch /data/jobs.json twice
let cachedJobs = null;
let inflightRequest = null;

// Simple Promise delay helper so the loading skeleton is visible in demos
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetches /data/jobs.json once and caches the result for other pages.
 */
async function fetchJobsOnce() {
  if (cachedJobs) return cachedJobs;

  if (!inflightRequest) {
    inflightRequest = (async () => {
      // 500ms artificial delay to showcase loading skeleton cards
      await delay(500);

      const response = await fetch('/data/jobs.json');
      if (!response.ok) {
        throw new Error(`Unable to load jobs (HTTP ${response.status}).`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid jobs data format.');
      }

      cachedJobs = data;
      return data;
    })().finally(() => {
      inflightRequest = null;
    });
  }

  return inflightRequest;
}

/**
 * Custom hook to share fetched jobs between Jobs and JobDetail pages.
 * Returns { jobs, isLoading, error, retry }.
 */
export function useJobs() {
  const [jobs, setJobs] = useState(() => cachedJobs || []);
  const [isLoading, setIsLoading] = useState(() => !cachedJobs);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    // Reuse cached jobs immediately if already fetched earlier
    if (cachedJobs) {
      setJobs(cachedJobs);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isCancelled = false;

    async function loadJobs() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchJobsOnce();
        if (!isCancelled) {
          setJobs(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err.message || 'Failed to load job listings. Please check your connection and try again.'
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadJobs();

    // Prevent React state updates if the component unmounts mid-request
    return () => {
      isCancelled = true;
    };
  }, [retryCount]);

  // Clear cache and trigger useEffect to refetch on Retry click
  const retry = useCallback(() => {
    cachedJobs = null;
    inflightRequest = null;
    setRetryCount((prev) => prev + 1);
  }, []);

  return { jobs, isLoading, error, retry };
}
