import { useEffect, useRef, useState } from "react";
import { getAllProducts } from "../api/productService";

const DEBOUNCE_MS = 300;

/**
 * Powers the Navbar's live search dropdown.
 *
 * Unlike a naive implementation that loads the ENTIRE catalog and filters
 * it in the browser, this calls the real backend search (same as Amazon/
 * Daraz-style search bars): the query is debounced so we're not hitting
 * the API on every keystroke, and a request counter guards against a
 * slow earlier response overwriting a newer one if the user keeps typing.
 */
export function useSearchSuggestions(query, maxResults = 6) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const latestRequestId = useRef(0);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed === "") {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const requestId = ++latestRequestId.current;

    const timer = setTimeout(() => {
      getAllProducts({ search: trimmed })
        .then((products) => {
          if (requestId !== latestRequestId.current) return; // a newer keystroke already fired
          setResults(products.slice(0, maxResults));
        })
        .catch(() => {
          if (requestId === latestRequestId.current) setResults([]);
        })
        .finally(() => {
          if (requestId === latestRequestId.current) setIsLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [trimmed, maxResults]);

  return { results, hasQuery: trimmed !== "", isLoading };
}
