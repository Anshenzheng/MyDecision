import React, { useEffect, useRef } from 'react';

const COLORS = [
  '#7c3aed', '#a78bfa', '#818cf8', '#6366f1',
  '#ec4899', '#f472b6', '#c084fc', '#e879f9',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4'
];

const degToRad = (deg) => (deg * Math.PI) / 180;

function Wheel({ options, isSpinning, winningIndex, onSpinComplete }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const startRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const isSpinningRef = useRef(false);

  const drawWheel = (rotationDeg) => {
    const canvas = canvasRef.current;
    if (!canvas || options.length === 0) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;
    const segmentAngleRad = (2 * Math.PI) / options.length;
    const rotationRad = degToRad(rotationDeg);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    options.forEach((option, index) => {
      const startAngleRad = index * segmentAngleRad - Math.PI / 2 + rotationRad;
      const endAngleRad = startAngleRad + segmentAngleRad;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngleRad, endAngleRad);
      ctx.closePath();

      ctx.fillStyle = COLORS[index % COLORS.length];
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngleRad + segmentAngleRad / 2);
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
  };

  const calculateTargetRotation = (winIndex) => {
    const segmentAngle = 360 / options.length;
    
    const currentCenterDeg = -90 + winIndex * segmentAngle + segmentAngle / 2;
    
    const targetCenterDeg = -90;
    
    let rotationNeeded = targetCenterDeg - currentCenterDeg;
    
    while (rotationNeeded < 0) {
      rotationNeeded += 360;
    }
    
    const fullRotations = 5 + Math.floor(Math.random() * 2);
    const totalRotation = rotationNeeded + 360 * fullRotations;
    
    return totalRotation;
  };

  useEffect(() => {
    drawWheel(currentRotationRef.current);
  }, [options]);

  useEffect(() => {
    if (isSpinning && winningIndex !== undefined && winningIndex !== null && !isSpinningRef.current) {
      isSpinningRef.current = true;
      startRotationRef.current = currentRotationRef.current;
      startTimeRef.current = Date.now();
      
      const targetRotation = calculateTargetRotation(winningIndex);
      const duration = 4000 + Math.random() * 2000;
      
      const animate = () => {
        const elapsed = Date.now() - startTimeRef.current;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentRotation = startRotationRef.current + (targetRotation * easeOutCubic);
        
        currentRotationRef.current = currentRotation;
        drawWheel(currentRotation);
        
        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          currentRotationRef.current = startRotationRef.current + targetRotation;
          drawWheel(currentRotationRef.current);
          isSpinningRef.current = false;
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
  }, [isSpinning, winningIndex, options]);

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
