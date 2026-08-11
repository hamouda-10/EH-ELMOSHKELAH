import { useState } from 'react';
import { ChatMessage } from '../types';

export function useTroubleshootApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (
    message: string, 
    history: ChatMessage[], 
    language: string, 
    category: string
  ): Promise<any | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/troubleshoot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message,
          history: history.map(h => ({ role: h.role, text: h.text })),
          language,
          category
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from API');
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { sendMessage, isLoading, error };
}
