import { useState, useEffect, useRef, useCallback } from 'react';
import { generateBadge } from '../utils/canvasUtils';

export function useBadgeGenerator(data) {
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const render = useCallback(async () => {
    if (!canvasRef.current || !data?.name) return;

    setIsLoading(true);
    setError(null);

    try {
      await generateBadge(canvasRef.current, data);
    } catch (err) {
      setError(err.message || 'Ошибка генерации бейджа');
    } finally {
      setIsLoading(false);
    }
  }, [data]);

  useEffect(() => {
    render();
  }, [render]);

  return { canvasRef, isLoading, error, rerender: render };
}
