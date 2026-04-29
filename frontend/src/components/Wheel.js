import React, { useEffect, useRef, useState } from 'react';

const COLORS = [
  '#7c3aed', '#a78bfa', '#818cf8', '#6366f1',
  '#ec4899', '#f472b6', '#c084fc', '#e879f9',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4'
];

function Wheel({ options, isSpinning, finalRotation, onSpinComplete }) {
  const canvasRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const startRotationRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || options.length === 0) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;
    const segmentAngle = (2 * Math.PI) / options.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    options.forEach((option, index) => {
      const startAngle = index * segmentAngle - Math.PI / 2 + rotation;
      const endAngle = startAngle + segmentAngle;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = COLORS[index % COLORS.length];
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      const displayText = option.length > 8 ? option.slice(0, 8) + '...' : option;
      ctx.fillText(displayText, radius - 30, 0);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, 35, 0, 2 * Math.PI);
    ctx.fillStyle = '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 28, 0, 2 * Math.PI);
    const gradient = ctx.createRadialGradient(centerX - 5, centerY - 5, 0, centerX, centerY, 28);
    gradient.addColorStop(0, '#a78bfa');
    gradient.addColorStop(1, '#6d28d9');
    ctx.fillStyle = gradient;
    ctx.fill();

  }, [options, rotation]);

  useEffect(() => {
    if (isSpinning) {
      startRotationRef.current = rotation;
      startTimeRef.current = Date.now();
      
      const duration = 4000 + Math.random() * 2000;
      const totalRotation = 360 * 5 + (finalRotation - (startRotationRef.current % 360));
      
      const animate = () => {
        const elapsed = Date.now() - startTimeRef.current;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentRotation = startRotationRef.current + (totalRotation * easeOutCubic);
        
        setRotation(currentRotation);
        
        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setRotation(finalRotation);
          if (onSpinComplete) {
            onSpinComplete();
          }
        }
      };
      
      animationRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isSpinning, finalRotation]);

  return (
    <div className="wheel-wrapper">
      <div className="wheel-pointer"></div>
      <canvas
        ref={canvasRef}
        width={340}
        height={340}
        style={{
          borderRadius: '50%',
          boxShadow: '0 10px 40px -10px rgba(124, 58, 237, 0.4), inset 0 0 0 15px white, inset 0 0 0 20px #7c3aed'
        }}
      />
    </div>
  );
}

export default Wheel;
