import { useState, useEffect } from 'react';
import { LOCAL_STORAGE_KEY } from '../constants/storage';

interface UseApiKeyManagementProps {
  initialApiKey?: string;
  onApiKeyChange?: (apiKey: string) => void;
}

export const useApiKeyManagement = ({ initialApiKey = '', onApiKeyChange }: UseApiKeyManagementProps) => {
  const [apiKey, setApiKey] = useState<string>(() => {
    if (initialApiKey) return initialApiKey;
    const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY);
    return storedKey || '';
  });
  const [isKeyStored, setIsKeyStored] = useState(!!initialApiKey);

  // Load API key from local storage on mount
  useEffect(() => {
    const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedKey) {
      setIsKeyStored(true);
      if (!initialApiKey) {
        setApiKey(storedKey);
        if (onApiKeyChange) {
          onApiKeyChange(storedKey);
        }
      }
    }
  }, [initialApiKey, onApiKeyChange]);

  // Update API key and notify parent
  const updateApiKey = (newKey: string) => {
    setApiKey(newKey);
    if (onApiKeyChange) {
      onApiKeyChange(newKey);
    }
  };

  // Save API key to local storage
  const saveKeyToLocalStorage = () => {
    if (apiKey.trim()) {
      localStorage.setItem(LOCAL_STORAGE_KEY, apiKey);
      setIsKeyStored(true);
    }
  };

  // Clear API key from local storage
  const clearStoredKey = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setIsKeyStored(false);
  };

  const hasApiKey = apiKey.trim().length > 0;

  return {
    apiKey,
    isKeyStored,
    hasApiKey,
    updateApiKey,
    saveKeyToLocalStorage,
    clearStoredKey,
  };
};

