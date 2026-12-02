import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { LiveMotionPreset } from '../../types/theme';

interface Character3DCanvasProps {
  preset: LiveMotionPreset;
}

export const Character3DCanvas: React.FC<Character3DCanvasProps> = ({ preset }) => {
  if (Platform.OS !== 'web') return null;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(false);
  const charPosRef = useRef({ x: 0, y: 0 });
  const presetRef = useRef(preset);
  presetRef.current = preset;

  useEffect(() => {
    pausedRef.current = false;
  }, [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="button"]')) return;
      const { x, y } = charPosRef.current;
      if (Math.hypot(e.clientX - x, e.clientY - y) < 65) {
        pausedRef.current = !pausedRef.current;
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    // Helper: 3D Extruded Box
    const draw3DBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      depth: number,
      frontTop: string,
      frontBot: string,
      sideCol: string
    ) => {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, frontTop);
      g.addColorStop(1, frontBot);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = sideCol;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + depth, y + depth * 0.4);
      ctx.lineTo(x + w + depth, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
    };

    // Helper: Suburban Cartoon House (Oggy / Doraemon / Shinchan)
    const drawCartoonHouse = (
      x: number,
      y: number,
      w: number,
      h: number,
      wallCol: string,
      sideCol: string,
      roofCol: string,
      winCol: string,
      hasChimney = true
    ) => {
      draw3DBox(x, y, w, h, 24, wallCol, wallCol, sideCol);

      // Pitched 3D Roof
      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(x - 10, y);
      ctx.lineTo(x + w * 0.5, y - 54);
      ctx.lineTo(x + w + 10, y);
      ctx.closePath();
      ctx.fill();

      // 3D Roof Side Slope
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y - 54);
      ctx.lineTo(x + w + 24, y - 40);
      ctx.lineTo(x + w + 32, y + 10);
      ctx.lineTo(x + w + 10, y);
      ctx.closePath();
      ctx.fill();

      if (hasChimney) {
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(x + w * 0.72, y - 52, 16, 28);
      }

      // Warm Cartoon Windows + Door
      ctx.fillStyle = winCol;
      ctx.fillRect(x + 18, y + 24, 24, 24);
      ctx.fillRect(x + w - 42, y + 24, 24, 24);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(x + w * 0.5 - 14, y + h - 54, 28, 54);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!pausedRef.current) time += dt;

      const W = window.innerWidth;
      const H = window.innerHeight;
      const active = presetRef.current;
      const cxBase = W * 0.56;
      ctx.clearRect(0, 0, W, H);

      // 1. OGGY & COCKROACHES — Oggy's Purple-Roofed Suburban House + Lawn + Oggy Chasing 3 Running Cockroaches!
      if (active === 'oggy') {
        // Green Lawn Floor
        const lawnGrad = ctx.createLinearGradient(0, H - 90, 0, H);
        lawnGrad.addColorStop(0, '#166534');
        lawnGrad.addColorStop(1, '#052E16');
        ctx.fillStyle = lawnGrad;
        ctx.fillRect(0, H - 90, W, 90);

        // Oggy's Iconic Houses (Scrolling neighborhood)
        const scroll = (time * 65) % 420;
        for (let i = -1; i < Math.ceil(W / 320) + 2; i++) {
          const hx = i * 360 - scroll;
          drawCartoonHouse(hx + 30, H - 250, 150, 160, '#FEF3C7', '#E5D3B3', '#7E22CE', '#38BDF8', true);
          // Puffing Chimney Smoke
          const smokeY = (time * 28 + i * 20) % 45;
          ctx.fillStyle = `rgba(255,255,255,${0.45 - smokeY / 100})`;
          ctx.beginPath();
          ctx.arc(hx + 146, H - 308 - smokeY, 8 + smokeY * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3 Cockroaches Running Fast Ahead (Joey, Dee Dee, Marky)
        const loopX = ((time * 210) % (W + 260)) - 130;
        const roachColors = ['#A855F7', '#84CC16', '#EC4899'];
        for (let r = 0; r < 3; r++) {
          const rx = loopX + r * 36;
          const ry = H - 72 - Math.abs(Math.sin(time * 14 + r)) * 12;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.fillStyle = '#78350F';
          ctx.beginPath();
          ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = roachColors[r];
          ctx.beginPath();
          ctx.arc(7, -2, 4, 0, Math.PI * 2);
          ctx.fill();
          // Antennae
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(9, -4);
          ctx.lineTo(16, -12);
          ctx.moveTo(9, -2);
          ctx.lineTo(17, -6);
          ctx.stroke();
          ctx.restore();
        }

        // Oggy Running & Chasing Behind with Flyswatter!
        const ox = loopX - 85;
        const oy = H - 108 - Math.abs(Math.sin(time * 10)) * 16;
        charPosRef.current = { x: ox, y: oy };
        ctx.save();
        ctx.translate(ox, oy);
        const oggyGrad = ctx.createRadialGradient(-4, -10, 4, 0, 0, 30);
        oggyGrad.addColorStop(0, '#60A5FA');
        oggyGrad.addColorStop(1, '#1D4ED8');
        ctx.fillStyle = oggyGrad;
        // Running Legs
        const legSwing = Math.sin(time * 16) * 14;
        ctx.strokeStyle = '#1D4ED8';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, 18);
        ctx.lineTo(-6 + legSwing, 36);
        ctx.moveTo(6, 18);
        ctx.lineTo(6 - legSwing, 36);
        ctx.stroke();
        // Body + White Belly + Head + Ears
        ctx.beginPath();
        ctx.ellipse(0, 4, 16, 22, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(4, 6, 9, 14, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = oggyGrad;
        ctx.beginPath();
        ctx.arc(4, -22, 16, 0, Math.PI * 2);
        ctx.fill();
        // Red Nose + Flyswatter in Hand
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(16, -22, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(12, -4);
        ctx.lineTo(34, -24 + Math.sin(time * 14) * 10);
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(30, -34 + Math.sin(time * 14) * 10, 14, 12);
        ctx.restore();
      }

      // 2. DORAEMON WORLD — 3D Japanese Neighborhood + All Characters Using Different Gadgets
      else if (active === 'doraemon') {
        // 3D Japanese Houses
        const scroll = (time * 30) % 380;
        for (let i = -1; i < Math.ceil(W / 320) + 2; i++) {
          const hx = i * 360 - scroll;
          drawCartoonHouse(hx + 20, H - 235, 145, 195, '#FFFBEB', '#E2E8F0', '#0284C7', '#FEF08A', false);
        }

        // 3D Neighborhood Road
        const roadGrad = ctx.createLinearGradient(0, H - 46, 0, H);
        roadGrad.addColorStop(0, '#475569');
        roadGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = roadGrad;
        ctx.fillRect(0, H - 46, W, 46);

        // 2A. Pink 3D Anywhere Door (Dokodemo Door) + Nobita stepping through
        const doorX = W * 0.24;
        const doorY = H - 46;
        draw3DBox(doorX - 20, doorY - 68, 40, 68, 10, '#F472B6', '#DB2777', '#9D174D');
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(doorX - 13, doorY - 60, 26, 56);
        // Nobita (yellow shirt, blue shorts, glasses)
        const nobitaX = doorX + 26 + Math.sin(time * 1.8) * 14;
        ctx.save();
        ctx.translate(nobitaX, doorY - 26);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(-8, -6, 16, 18);
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(-8, 12, 16, 8);
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(0, -16, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-4, -16, 3.5, 0, Math.PI * 2);
        ctx.arc(4, -16, 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 2B. Shizuka on the left using the Small Light / Pass Loop
        const shizX = W * 0.42 + Math.sin(time * 1.5) * 12;
        ctx.save();
        ctx.translate(shizX, doorY - 26);
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.moveTo(-7, -6);
        ctx.lineTo(7, -6);
        ctx.lineTo(14, 18);
        ctx.lineTo(-14, 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FED7AA';
        ctx.beginPath();
        ctx.arc(0, -16, 9, 0, Math.PI * 2);
        ctx.fill();
        // Glowing Small Light beam
        ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.beginPath();
        ctx.moveTo(10, -2);
        ctx.lineTo(36, -12);
        ctx.lineTo(36, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 2C. Gian (orange shirt + Memory Bread) & Suneo (cyan shirt + RC/Air Cannon)
        const gianX = W * 0.68 + Math.cos(time * 1.3) * 14;
        ctx.save();
        ctx.translate(gianX, doorY - 30);
        ctx.fillStyle = '#EA580C';
        ctx.fillRect(-12, -8, 24, 22);
        ctx.fillStyle = '#92400E';
        ctx.fillRect(-12, 14, 24, 10);
        ctx.fillStyle = '#FDBA74';
        ctx.beginPath();
        ctx.arc(0, -18, 11, 0, Math.PI * 2);
        ctx.fill();
        // Memory Bread in hand
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.5;
        ctx.fillRect(14, -6, 12, 14);
        ctx.strokeRect(14, -6, 12, 14);
        ctx.restore();

        const suneoX = W * 0.78 + Math.sin(time * 1.6) * 12;
        ctx.save();
        ctx.translate(suneoX, doorY - 25);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(-8, -6, 16, 18);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-8, 12, 16, 8);
        ctx.fillStyle = '#FED7AA';
        ctx.beginPath();
        ctx.arc(0, -15, 9, 0, Math.PI * 2);
        ctx.fill();
        // Air Cannon on arm
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(-20, -4, 14, 8);
        ctx.restore();

        // 2D. Doraemon flying overhead with Bamboo Copter
        const dx = cxBase + Math.sin(time * 1.1) * 170;
        const dy = H * 0.44 + Math.sin(time * 2.2) * 28;
        charPosRef.current = { x: dx, y: dy };

        ctx.save();
        ctx.translate(dx, dy);
        const bladeW = 28 * Math.cos(time * 18);
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, -48);
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-bladeW, -48);
        ctx.lineTo(bladeW, -48);
        ctx.stroke();

        const doraGrad = ctx.createRadialGradient(-8, -16, 4, 0, -10, 32);
        doraGrad.addColorStop(0, '#38BDF8');
        doraGrad.addColorStop(0.7, '#0284C7');
        doraGrad.addColorStop(1, '#0369A1');
        ctx.fillStyle = doraGrad;
        ctx.beginPath();
        ctx.arc(0, 12, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -14, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, -10, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 14, 13, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(0, -16, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(0, 4, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. SHINCHAN VIBES — Shinchan Sitting & Thinking on Building 1, Shiro on Building 2, Friends on 3D Road
      else if (active === 'sinchan') {
        // 3D Road at bottom
        const roadGrad = ctx.createLinearGradient(0, H - 52, 0, H);
        roadGrad.addColorStop(0, '#475569');
        roadGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = roadGrad;
        ctx.fillRect(0, H - 52, W, 52);
        ctx.strokeStyle = '#FDE047';
        ctx.setLineDash([18, 14]);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, H - 26);
        ctx.lineTo(W, H - 26);
        ctx.stroke();
        ctx.setLineDash([]);

        // Building 1 (Left) — Shinchan sitting & thinking on the roof
        const b1X = W * 0.24 - 75;
        const b1H = 195;
        const b1Y = H - 52 - b1H;
        draw3DBox(b1X, b1Y, 150, b1H, 28, '#FEF3C7', '#FDE68A', '#F59E0B');
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(b1X - 6, b1Y - 10, 162, 12);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(b1X + 24, b1Y + 34, 34, 42);
        ctx.fillRect(b1X + 90, b1Y + 34, 34, 42);

        // Shinchan sitting on Building 1 roof
        const sx = b1X + 75;
        const sy = b1Y - 26;
        charPosRef.current = { x: sx, y: sy };
        ctx.save();
        ctx.translate(sx, sy);
        // Dangling legs
        ctx.fillStyle = '#FDBA74';
        ctx.fillRect(-10, 12, 6, 14);
        ctx.fillRect(4, 12, 6, 14);
        // Yellow shorts + Red shirt
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(-12, 4, 24, 10);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-12, -12, 24, 16);
        // Head tilted thoughtfully
        ctx.fillStyle = '#FDBA74';
        ctx.beginPath();
        ctx.arc(0, -24, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(0, -31, 11, Math.PI, 0);
        ctx.fill();
        // Iconic thick eyebrows
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-8, -28);
        ctx.lineTo(-2, -29);
        ctx.moveTo(2, -29);
        ctx.lineTo(8, -28);
        ctx.stroke();
        // Floating Thinking Bubble
        const bob = Math.sin(time * 2.5) * 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(22, -46 + bob, 4, 0, Math.PI * 2);
        ctx.arc(32, -58 + bob, 6, 0, Math.PI * 2);
        ctx.arc(48, -72 + bob, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillText('?', 44, -67 + bob);
        ctx.restore();

        // Building 2 (Right) — Shiro (his pet dog) sitting on the roof
        const b2X = W * 0.72 - 70;
        const b2H = 165;
        const b2Y = H - 52 - b2H;
        draw3DBox(b2X, b2Y, 140, b2H, 26, '#E0F2FE', '#BAE6FD', '#0284C7');
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(b2X - 6, b2Y - 10, 152, 12);

        // Shiro sitting on Building 2 roof
        const shiroX = b2X + 70;
        const shiroY = b2Y - 22;
        ctx.save();
        ctx.translate(shiroX, shiroY);
        // Fluffy white body & head
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(0, 6, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-4, -8, 10, 0, Math.PI * 2);
        ctx.fill();
        // Wagging tail
        ctx.beginPath();
        ctx.arc(14, 2 + Math.sin(time * 10) * 3, 5, 0, Math.PI * 2);
        ctx.fill();
        // Blue collar & eyes
        ctx.fillStyle = '#3B82F6';
        ctx.fillRect(-10, -1, 12, 3);
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(-8, -9, 1.8, 0, Math.PI * 2);
        ctx.arc(-2, -9, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Friends on the 3D Road below (Kazama, Nene, Masao, Bo-chan)
        const friends = [
          { offset: 0, shirt: '#2563EB', hair: '#1E293B' },   // Kazama
          { offset: 52, shirt: '#EC4899', hair: '#78350F' },  // Nene
          { offset: 104, shirt: '#16A34A', hair: '#64748B' }, // Masao
          { offset: 156, shirt: '#EAB308', hair: '#18181B' }, // Bo-chan
        ];
        const walkBase = ((time * 42) % (W + 240)) - 180;
        friends.forEach((f, idx) => {
          const fx = walkBase + f.offset;
          const fy = H - 36 + Math.abs(Math.sin(time * 6 + idx)) * -4;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.fillStyle = f.shirt;
          ctx.fillRect(-8, -6, 16, 16);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(-8, 10, 16, 6);
          ctx.fillStyle = '#FDBA74';
          ctx.beginPath();
          ctx.arc(0, -15, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = f.hair;
          ctx.beginPath();
          ctx.arc(0, -19, 8, Math.PI, 0);
          ctx.fill();
          ctx.restore();
        });
      }

      // 4. BARBIE DREAM — 3D Malibu Pink Dreamhouse + Pink Patio Ground + Walking Barbie (On Ground)
      else if (active === 'barbie') {
        const scroll = (time * 32) % 380;
        for (let i = -1; i < Math.ceil(W / 320) + 2; i++) {
          const hx = i * 360 - scroll;
          draw3DBox(hx + 20, H - 270, 155, 230, 26, '#FCE7F3', '#FBCFE8', '#F472B6');
          ctx.fillStyle = '#DB2777';
          ctx.fillRect(hx + 12, H - 185, 170, 10);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(hx + 40, H - 245, 36, 48);
          ctx.fillRect(hx + 105, H - 245, 36, 48);
        }

        // 3D Pink Runway / Patio Ground
        const patioGrad = ctx.createLinearGradient(0, H - 44, 0, H);
        patioGrad.addColorStop(0, '#F472B6');
        patioGrad.addColorStop(1, '#BE185D');
        ctx.fillStyle = patioGrad;
        ctx.fillRect(0, H - 44, W, 44);

        const bx = cxBase + Math.sin(time * 1.1) * 150;
        const by = H - 78 + Math.abs(Math.sin(time * 4)) * -4;
        charPosRef.current = { x: bx, y: by };

        ctx.save();
        ctx.translate(bx, by);
        const dressGrad = ctx.createLinearGradient(0, -12, 0, 34);
        dressGrad.addColorStop(0, '#F472B6');
        dressGrad.addColorStop(1, '#BE185D');
        ctx.fillStyle = dressGrad;
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.lineTo(10, -10);
        ctx.lineTo(22, 34);
        ctx.lineTo(-22, 34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(0, -24, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FED7AA';
        ctx.beginPath();
        ctx.arc(0, -22, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. MARVEL HEROES — 3D Stark/Avengers Tower, Iron Man, Cap's Shield & Thor's Lightning
      else if (active === 'marvel') {
        const scroll = (time * 46) % 380;
        for (let i = -1; i < Math.ceil(W / 280) + 2; i++) {
          const tx = i * 320 - scroll;
          draw3DBox(tx + 30, H - 340, 114, 340, 28, '#2D1426', '#120A12', '#170812');
          // Glowing Arc Reactor & Avengers Spire
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(tx + 87, H - 280, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 16px system-ui, sans-serif';
          ctx.fillText('A', tx + 81, H - 274);
        }

        // Captain America's Spinning 3D Vibranium Shield
        const shieldX = cxBase - 140 + Math.cos(time * 1.6) * 90;
        const shieldY = H * 0.42 + Math.sin(time * 2.2) * 24;
        ctx.save();
        ctx.translate(shieldX, shieldY);
        ctx.rotate(time * 6);
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Thor's Mjolnir + Lightning Crackle
        const thorX = cxBase + 165 + Math.sin(time * 1.4) * 50;
        const thorY = H * 0.36 + Math.cos(time * 2.5) * 20;
        ctx.save();
        ctx.translate(thorX, thorY);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -18 + Math.sin(time * 20) * 6);
        ctx.lineTo(8, -30);
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-12, -8, 24, 14);
        ctx.fillStyle = '#78350F';
        ctx.fillRect(-2, 6, 4, 16);
        ctx.restore();

        // Iron Man Flying with Repulsor Beams
        const ix = cxBase + Math.sin(time * 1.3) * 170;
        const iy = H * 0.56 + Math.cos(time * 2.1) * 38;
        charPosRef.current = { x: ix, y: iy };

        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(Math.cos(time * 1.3) * 0.25);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-14, 34);
        ctx.lineTo(-26, 72 + Math.sin(time * 18) * 6);
        ctx.moveTo(14, 34);
        ctx.lineTo(26, 72 + Math.cos(time * 18) * 6);
        ctx.stroke();

        const armorGrad = ctx.createRadialGradient(-4, -8, 3, 0, 0, 28);
        armorGrad.addColorStop(0, '#F87171');
        armorGrad.addColorStop(0.6, '#DC2626');
        armorGrad.addColorStop(1, '#7F1D1D');
        ctx.fillStyle = armorGrad;
        ctx.beginPath();
        ctx.moveTo(-15, -12);
        ctx.lineTo(15, -12);
        ctx.lineTo(10, 26);
        ctx.lineTo(-10, 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(0, -24, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(0, 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. CINDERELLA: Royal 3D Castle, Rolling Pumpkin Carriage & Twirling Ballgown
      else if (active === 'cinderella') {
        const scroll = (time * 36) % 360;

        // Twinkling fairy stars
        for (let s = 0; s < 26; s++) {
          const sx = ((s * 97) % W);
          const sy = ((s * 53) % (H * 0.55));
          ctx.globalAlpha = 0.25 + Math.abs(Math.sin(time * 2.2 + s)) * 0.7;
          ctx.fillStyle = s % 3 === 0 ? '#BAE6FD' : '#FDE68A';
          ctx.beginPath();
          ctx.arc(sx, sy, s % 2 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 3D Royal Castle Towers
        for (let i = -1; i < Math.ceil(W / 170) + 2; i++) {
          const bx = i * 180 - scroll;
          const bh = H * (0.42 + (Math.abs(i) % 3) * 0.14);
          const by = H - bh;
          draw3DBox(bx, by, 110, bh, 26, '#1E3A5F', '#0F172A', '#091124');
          // Turret spire
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(bx - 6, by);
          ctx.lineTo(bx + 55, by - 64);
          ctx.lineTo(bx + 116, by);
          ctx.closePath();
          ctx.fill();
          // Glowing royal arch windows
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 3; c++) {
              if (by + 30 + r * 38 > H) continue;
              ctx.globalAlpha = Math.sin(time * 1.5 + i + r + c) > -0.1 ? 0.8 : 0.18;
              ctx.fillStyle = '#BAE6FD';
              ctx.fillRect(bx + 18 + c * 28, by + 26 + r * 38, 12, 20);
            }
          }
          ctx.globalAlpha = 1;
        }

        // Cobblestone road
        ctx.fillStyle = '#0B1324';
        ctx.fillRect(0, H - 36, W, 36);

        // Rolling Golden-Cyan Pumpkin Carriage
        const carriageX = ((time * 58) % (W + 240)) - 120;
        const carriageY = H - 72 + Math.sin(time * 6) * 2;
        ctx.save();
        ctx.translate(carriageX, carriageY);
        // Pumpkin body
        const pGrad = ctx.createRadialGradient(-6, -12, 4, 0, -8, 30);
        pGrad.addColorStop(0, '#E0F2FE');
        pGrad.addColorStop(0.55, '#38BDF8');
        pGrad.addColorStop(1, '#0284C7');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.ellipse(0, -10, 30, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        // Gold ribs & crown
        ctx.strokeStyle = '#FDE68A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -10, 14, 24, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Rotating spoked wheels
        [-18, 18].forEach((wx) => {
          ctx.save();
          ctx.translate(wx, 18);
          ctx.rotate(time * 3.5);
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.moveTo(-12, 0);
          ctx.lineTo(12, 0);
          ctx.moveTo(0, -12);
          ctx.lineTo(0, 12);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();

        // Twirling Cinderella on the cobblestone ground (not flying)
        const cx = cxBase + Math.sin(time * 0.9) * 140;
        const cy = H - 72 + Math.abs(Math.sin(time * 3.5)) * -4;
        charPosRef.current = { x: cx, y: cy };
        const skirtFlare = Math.sin(time * 4) * 5;

        ctx.save();
        ctx.translate(cx, cy);
        // Fairy dust aura
        ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 8, 42 + Math.sin(time * 3) * 4, 0, Math.PI * 2);
        ctx.fill();
        // Shimmering ballgown
        const gownGrad = ctx.createLinearGradient(0, -12, 0, 38);
        gownGrad.addColorStop(0, '#BAE6FD');
        gownGrad.addColorStop(1, '#0EA5E9');
        ctx.fillStyle = gownGrad;
        ctx.beginPath();
        ctx.moveTo(-9, -10);
        ctx.lineTo(9, -10);
        ctx.lineTo(32 + skirtFlare, 36);
        ctx.lineTo(-32 - skirtFlare, 36);
        ctx.closePath();
        ctx.fill();
        // Head & golden updo
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(0, -24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, -34, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. HARRY POTTER: Hogwarts 3D Towers, Floating Candles, Broomstick & Golden Snitch
      else if (active === 'harry_potter') {
        const scroll = (time * 38) % 360;

        // 3D Hogwarts Stone Towers
        for (let i = -1; i < Math.ceil(W / 165) + 2; i++) {
          const bx = i * 170 - scroll;
          const bh = H * (0.45 + (Math.abs(i) % 3) * 0.14);
          const by = H - bh;
          draw3DBox(bx, by, 108, bh, 26, '#3B1D24', '#1A0D10', '#0E0608');
          // Pointed slate roof
          ctx.fillStyle = '#4A252D';
          ctx.beginPath();
          ctx.moveTo(bx - 8, by);
          ctx.lineTo(bx + 54, by - 68);
          ctx.lineTo(bx + 116, by);
          ctx.closePath();
          ctx.fill();
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 3; c++) {
              if (by + 28 + r * 36 > H) continue;
              ctx.globalAlpha = Math.sin(time * 1.8 + i + r + c) > -0.2 ? 0.8 : 0.16;
              ctx.fillStyle = '#FBBF24';
              ctx.fillRect(bx + 16 + c * 28, by + 24 + r * 36, 12, 18);
            }
          }
          ctx.globalAlpha = 1;
        }

        // Great Hall Floating Candles
        for (let c = 0; c < 14; c++) {
          const candleX = ((c * 113 + time * 14) % W);
          const candleY = H * (0.22 + (c % 4) * 0.12) + Math.sin(time * 2.2 + c) * 14;
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(candleX - 3, candleY, 6, 18);
          // Flickering flame
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(candleX, candleY - 4, 3.5 + Math.sin(time * 12 + c) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flying Harry on Nimbus 2000 + Golden Snitch
        const cx = cxBase + Math.sin(time * 1.35) * 175;
        const cy = H * 0.48 + Math.cos(time * 2.3) * 36;
        const tilt = Math.cos(time * 1.35) * 0.18;
        charPosRef.current = { x: cx, y: cy };

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        // Broomstick bristles & handle
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.moveTo(-48, 12);
        ctx.lineTo(-26, 4);
        ctx.lineTo(-24, 18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-28, 11);
        ctx.lineTo(38, -6);
        ctx.stroke();
        // Flowing Gryffindor scarf
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(4, -10);
        ctx.quadraticCurveTo(-18, -12 + Math.sin(time * 9) * 5, -34, -4 + Math.cos(time * 9) * 5);
        ctx.stroke();
        // Wizard robe & head
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.moveTo(-10, 6);
        ctx.lineTo(8, -12);
        ctx.lineTo(15, 4);
        ctx.lineTo(-2, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(11, -19, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Fluttering Golden Snitch ahead of Harry
        const snitchX = cx + 64 + Math.sin(time * 4.5) * 16;
        const snitchY = cy - 18 + Math.cos(time * 6) * 12;
        const wingY = Math.sin(time * 24) * 7;
        ctx.save();
        ctx.translate(snitchX, snitchY);
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -8 + wingY);
        ctx.moveTo(0, 0);
        ctx.lineTo(14, -8 - wingY);
        ctx.stroke();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. WEDNESDAY: Nevermore 3D Manor, Full Moon, Flying Ravens & Thing
      else if (active === 'wednesday') {
        const scroll = (time * 32) % 360;

        // Glowing Full Moon
        const moonX = W * 0.78;
        const moonY = H * 0.22;
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 95);
        moonGlow.addColorStop(0, 'rgba(228, 228, 231, 0.95)');
        moonGlow.addColorStop(0.45, 'rgba(139, 92, 246, 0.22)');
        moonGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 95, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E4E4E7';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
        ctx.fill();

        // 3D Gothic Nevermore Manor Towers
        for (let i = -1; i < Math.ceil(W / 170) + 2; i++) {
          const bx = i * 175 - scroll;
          const bh = H * (0.42 + (Math.abs(i) % 3) * 0.14);
          const by = H - bh;
          draw3DBox(bx, by, 108, bh, 24, '#1C1C26', '#09090B', '#050507');
          ctx.fillStyle = '#2B2B38';
          ctx.beginPath();
          ctx.moveTo(bx - 6, by);
          ctx.lineTo(bx + 54, by - 72);
          ctx.lineTo(bx + 114, by);
          ctx.closePath();
          ctx.fill();
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 3; c++) {
              if (by + 30 + r * 38 > H) continue;
              ctx.globalAlpha = Math.sin(time * 1.4 + i + r + c) > 0.1 ? 0.72 : 0.12;
              ctx.fillStyle = '#8B5CF6';
              ctx.fillRect(bx + 16 + c * 28, by + 26 + r * 38, 12, 20);
            }
          }
          ctx.globalAlpha = 1;
        }

        // Wednesday Addams + Thing on courtyard ground (no animals)
        const cx = cxBase + Math.sin(time * 0.95) * 145;
        const cy = H - 66 + Math.abs(Math.sin(time * 3.5)) * -4;
        charPosRef.current = { x: cx, y: cy };

        ctx.save();
        ctx.translate(cx, cy);
        // Black gothic dress
        ctx.fillStyle = '#09090B';
        ctx.strokeStyle = '#8B5CF6';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11, -10);
        ctx.lineTo(11, -10);
        ctx.lineTo(22, 36);
        ctx.lineTo(-22, 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // White collar
        ctx.fillStyle = '#F4F4F5';
        ctx.beginPath();
        ctx.moveTo(-8, -10);
        ctx.lineTo(0, -2);
        ctx.lineTo(8, -10);
        ctx.closePath();
        ctx.fill();
        // Pale face & twin braids
        ctx.fillStyle = '#E4E4E7';
        ctx.beginPath();
        ctx.arc(0, -22, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#09090B';
        ctx.fillRect(-14, -22, 4.5, 25);
        ctx.fillRect(9.5, -22, 4.5, 25);
        // Thing scuttling beside her
        const thingX = 34 + Math.sin(time * 5) * 6;
        const thingY = 30 + Math.abs(Math.sin(time * 9)) * -5;
        ctx.fillStyle = '#E2B49A';
        ctx.fillRect(thingX - 5, thingY - 4, 10, 8);
        ctx.fillRect(thingX - 6, thingY - 10, 2.5, 6);
        ctx.fillRect(thingX - 1.5, thingY - 11, 2.5, 7);
        ctx.fillRect(thingX + 3, thingY - 10, 2.5, 6);
        ctx.restore();
      }

      // 9. BATMAN: Gotham 3D Skyline, Sweeping Bat-Signal, Rain & Gliding Batman
      else {
        const scroll = (time * 48) % 360;

        // Sweeping Bat-Signal Searchlight Beam
        const beamAngle = -0.35 + Math.sin(time * 0.7) * 0.25;
        ctx.save();
        ctx.translate(W * 0.2, H);
        ctx.rotate(beamAngle);
        const beamGrad = ctx.createLinearGradient(0, 0, 0, -H * 1.1);
        beamGrad.addColorStop(0, 'rgba(245, 158, 11, 0.26)');
        beamGrad.addColorStop(1, 'rgba(245, 158, 11, 0.02)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-130, -H * 1.15);
        ctx.lineTo(130, -H * 1.15);
        ctx.lineTo(16, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 3D Gotham Art-Deco Skyscrapers
        for (let i = -1; i < Math.ceil(W / 160) + 2; i++) {
          const bx = i * 165 - scroll;
          const bh = H * (0.44 + (Math.abs(i) % 3) * 0.15);
          const by = H - bh;
          draw3DBox(bx, by, 108, bh, 26, '#181C28', '#08090D', '#050609');
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 3; c++) {
              if (by + 28 + r * 36 > H) continue;
              ctx.globalAlpha = Math.sin(time * 1.9 + i + r + c) > -0.2 ? 0.78 : 0.14;
              ctx.fillStyle = '#F59E0B';
              ctx.fillRect(bx + 16 + c * 28, by + 24 + r * 36, 12, 18);
            }
          }
          ctx.globalAlpha = 1;
        }

        // Atmospheric Gotham Rain
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 40; r++) {
          const rx = ((r * 83 + time * 140) % W);
          const ry = ((r * 67 + time * 460) % H);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 16);
          ctx.stroke();
        }

        // Gliding Batman with Billowing Cape
        const cx = cxBase + Math.sin(time * 1.25) * 165;
        const cy = H * 0.46 + Math.cos(time * 2.1) * 32;
        const capeFlare = Math.sin(time * 6) * 6;
        charPosRef.current = { x: cx, y: cy };

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.cos(time * 1.25) * 0.14);
        // Scalloped cape
        ctx.fillStyle = '#090A0F';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(10, -24);
        ctx.lineTo(42 + capeFlare, 20);
        ctx.lineTo(16, 14);
        ctx.lineTo(0, 32);
        ctx.lineTo(-16, 14);
        ctx.lineTo(-42 - capeFlare, 20);
        ctx.lineTo(-10, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bat ears & glowing white eyes
        ctx.fillStyle = '#181C28';
        ctx.beginPath();
        ctx.moveTo(-7, -26);
        ctx.lineTo(-9, -40);
        ctx.lineTo(-2, -31);
        ctx.lineTo(2, -31);
        ctx.lineTo(9, -40);
        ctx.lineTo(7, -26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-5, -26, 3.5, 2);
        ctx.fillRect(1.5, -26, 3.5, 2);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <View style={styles.overlay} pointerEvents="none">
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
});
