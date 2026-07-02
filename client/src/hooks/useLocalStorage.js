import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error('localStorage error:', error);
      }
    },
    [key, storedValue],
  );

  useEffect(() => {
    setStoredValue(readValue());
  }, [readValue]);

  return [storedValue, setValue];
}

export function useSessionAuth(storageKey, defaultPassword) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const sessionAuth = sessionStorage.getItem(`${storageKey}_session`);
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, [storageKey]);

  const getStoredPassword = () => {
    return localStorage.getItem(storageKey) || defaultPassword;
  };

  const login = (password) => {
    if (password === getStoredPassword()) {
      sessionStorage.setItem(`${storageKey}_session`, 'true');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    sessionStorage.removeItem(`${storageKey}_session`);
    setIsAuthenticated(false);
  };

  const setPassword = (newPassword) => {
    localStorage.setItem(storageKey, newPassword);
  };

  return { isAuthenticated, login, logout, setPassword, getStoredPassword };
}
