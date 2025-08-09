import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function ThreeBottle() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = 400;
    canvas.height = 300;

    let animationId: number;
    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw animated background particles
      ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
      for (let i = 0; i < 20; i++) {
        const x = 50 + (i * 15) + Math.sin(time + i) * 10;
        const y = 50 + Math.cos(time + i * 0.5) * 20;
        const size = 2 + Math.sin(time + i) * 1;
        
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw medicine bottle silhouette
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2;

      // Bottle body
      const bottleX = canvas.width / 2 - 40;
      const bottleY = 80;
      const bottleWidth = 80;
      const bottleHeight = 120;

      ctx.beginPath();
      ctx.roundRect(bottleX, bottleY, bottleWidth, bottleHeight, 10);
      ctx.fill();
      ctx.stroke();

      // Bottle cap
      ctx.beginPath();
      ctx.roundRect(bottleX + 15, bottleY - 20, bottleWidth - 30, 25, 5);
      ctx.fill();
      ctx.stroke();

      // Pills floating around
      ctx.fillStyle = "rgba(16, 185, 129, 0.8)"; // medical-green
      for (let i = 0; i < 8; i++) {
        const angle = (time + i) * 0.5;
        const radius = 60 + Math.sin(time + i) * 20;
        const x = canvas.width / 2 + Math.cos(angle) * radius;
        const y = canvas.height / 2 + Math.sin(angle) * radius * 0.6;
        const size = 3 + Math.sin(time + i * 2) * 1;

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      time += 0.02;
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  return (
    <motion.div 
      className="relative w-full max-w-lg mx-auto lg:mx-0"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, delay: 0.8 }}
    >
      <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
        <canvas
          ref={canvasRef}
          className="w-full h-auto rounded-2xl"
          data-testid="three-bottle-canvas"
        />
        
        {/* Decorative elements */}
        <motion.div 
          className="absolute -top-4 -right-4 w-8 h-8 bg-medical-green rounded-full opacity-60"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <motion.div 
          className="absolute -bottom-4 -left-4 w-6 h-6 bg-white rounded-full opacity-40"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>
    </motion.div>
  );
}
