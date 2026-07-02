import { forwardRef } from 'react';
import { useBadgeGenerator } from '../hooks/useBadgeGenerator';

const BadgeCanvas = forwardRef(function BadgeCanvas({ data }, ref) {
  const { canvasRef, isLoading, error } = useBadgeGenerator(data);

  const setCanvasRef = (el) => {
    canvasRef.current = el;
    if (typeof ref === 'function') {
      ref(el);
    } else if (ref) {
      ref.current = el;
    }
  };

  return (
    <div className="badge-canvas-wrapper">
      {isLoading && <div className="badge-loading">Генерация бейджа...</div>}
      {error && <div className="badge-error">{error}</div>}
      <canvas
        ref={setCanvasRef}
        className="badge-canvas"
        aria-label="Цифровой бейдж участника"
      />
    </div>
  );
});

export default BadgeCanvas;
