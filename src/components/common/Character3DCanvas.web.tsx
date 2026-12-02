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

      // 2. DORAEMON WORLD — Nobita's Japanese House + Puffy Clouds + Flying Doraemon
      else if (active === 'doraemon') {
        // Nobita's 2-Story Japanese Houses
        const scroll = (time * 35) % 380;
        for (let i = -1; i < Math.ceil(W / 320) + 2; i++) {
          const hx = i * 360 - scroll;
          drawCartoonHouse(hx + 20, H - 220, 145, 220, '#FFFBEB', '#E2E8F0', '#0284C7', '#FEF08A', false);
        }
        const dx = cxBase + Math.sin(time * 1.1) * 170;
        const dy = H * 0.52 + Math.sin(time * 2.2) * 34;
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

      // 3. SHINCHAN VIBES — Nohara House + Bouncing Shinchan
      else if (active === 'sinchan') {
        const scroll = (time * 40) % 360;
        for (let i = -1; i < Math.ceil(W / 300) + 2; i++) {
          const hx = i * 340 - scroll;
          drawCartoonHouse(hx + 20, H - 210, 140, 210, '#FEF3C7', '#FDE68A', '#EF4444', '#BAE6FD', false);
        }
        const sx = cxBase + Math.sin(time * 1.4) * 160;
        const sy = H - 120 - Math.abs(Math.sin(time * 4.5)) * 75;
        charPosRef.current = { x: sx, y: sy };

        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-13, -6, 26, 22);
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(-13, 16, 26, 12);
        ctx.fillStyle = '#FDBA74';
        ctx.beginPath();
        ctx.arc(0, -20, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(0, -28, 12, Math.PI, 0);
        ctx.fill();
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = '#18181B';
        ctx.beginPath();
        ctx.moveTo(-9, -24);
        ctx.lineTo(-3, -25);
        ctx.moveTo(3, -25);
        ctx.lineTo(9, -24);
        ctx.stroke();
        ctx.restore();
      }

      // 4. BARBIE DREAM — Malibu Pink Dreamhouse Mansion + Palm Trees + Barbie
      else if (active === 'barbie') {
        const scroll = (time * 32) % 380;
        for (let i = -1; i < Math.ceil(W / 320) + 2; i++) {
          const hx = i * 360 - scroll;
          draw3DBox(hx + 20, H - 260, 155, 260, 26, '#FCE7F3', '#FBCFE8', '#F472B6');
          // Pink Balcony + Heart Arch
          ctx.fillStyle = '#DB2777';
          ctx.fillRect(hx + 12, H - 165, 170, 10);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(hx + 40, H - 235, 36, 52);
          ctx.fillRect(hx + 105, H - 235, 36, 52);
        }
        const bx = cxBase + Math.sin(time * 1.1) * 150;
        const by = H * 0.56 + Math.cos(time * 2.0) * 26;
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
        ctx.lineTo(22, 36);
        ctx.lineTo(-22, 36);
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

      // 5. MARVEL HEROES — 3D Stark/Avengers Tower + Flying Iron Man
      else if (active === 'marvel') {
        const scroll = (time * 50) % 360;
        for (let i = -1; i < Math.ceil(W / 280) + 2; i++) {
          const tx = i * 320 - scroll;
          draw3DBox(tx + 30, H - 340, 110, 340, 28, '#2D1426', '#120A12', '#170812');
          // Stark Tower Slanted Wing + Glowing 'A'
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(tx + 85, H - 280, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        const ix = cxBase + Math.sin(time * 1.3) * 170;
        const iy = H * 0.54 + Math.cos(time * 2.1) * 45;
        charPosRef.current = { x: ix, y: iy };

        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(Math.cos(time * 1.3) * 0.28);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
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

      // 6. CINDERELLA / HARRY POTTER / WEDNESDAY / BATMAN (Distinct 3D Castles, Towers & Characters)
      else {
        const isCastle = active === 'cinderella' || active === 'harry_potter' || active === 'wednesday';
        const scroll = (time * 42) % 340;
        const themePal =
          active === 'cinderella'
            ? ['#1E293B', '#0F172A', '#090F1D', '#38BDF8', '#BAE6FD']
            : active === 'harry_potter'
            ? ['#2B1418', '#140B0D', '#0D0607', '#452026', '#FBBF24']
            : active === 'wednesday'
            ? ['#18181F', '#09090B', '#050507', '#2B2B38', '#8B5CF6']
            : ['#181C28', '#08090D', '#050609', '#2A3142', '#F59E0B'];

        for (let i = -1; i < Math.ceil(W / 160) + 2; i++) {
          const bx = i * 165 - scroll;
          const bh = H * (0.4 + (Math.abs(i) % 3) * 0.14);
          const by = H - bh;
          draw3DBox(bx, by, 108, bh, 24, themePal[0], themePal[1], themePal[2]);
          if (isCastle) {
            ctx.fillStyle = themePal[3];
            ctx.beginPath();
            ctx.moveTo(bx - 6, by);
            ctx.lineTo(bx + 54, by - 56);
            ctx.lineTo(bx + 114, by);
            ctx.closePath();
            ctx.fill();
          }
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 3; c++) {
              if (by + 28 + r * 36 > H) continue;
              ctx.globalAlpha = Math.sin(time * 1.7 + i + r + c) > -0.2 ? 0.75 : 0.14;
              ctx.fillStyle = themePal[4];
              ctx.fillRect(bx + 16 + c * 28, by + 24 + r * 36, 12, 18);
            }
          }
          ctx.globalAlpha = 1;
        }

        const cx = cxBase + Math.sin(time * 1.1) * 150;
        const cy = H * 0.55 + Math.cos(time * 2.0) * 28;
        charPosRef.current = { x: cx, y: cy };

        ctx.save();
        ctx.translate(cx, cy);
        if (active === 'batman') {
          ctx.fillStyle = '#090A0F';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(8, -24);
          ctx.lineTo(36, 22);
          ctx.lineTo(14, 14);
          ctx.lineTo(0, 32);
          ctx.lineTo(-14, 14);
          ctx.lineTo(-36, 22);
          ctx.lineTo(-8, -24);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (active === 'harry_potter') {
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-42, 16);
          ctx.lineTo(36, -6);
          ctx.stroke();
          ctx.fillStyle = '#7F1D1D';
          ctx.beginPath();
          ctx.moveTo(-12, 8);
          ctx.lineTo(8, -12);
          ctx.lineTo(14, 4);
          ctx.lineTo(-4, 14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(10, -20, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(46, -18 + Math.sin(time * 8) * 6, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (active === 'cinderella') {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(-8, -8);
          ctx.lineTo(8, -8);
          ctx.lineTo(28, 36);
          ctx.lineTo(-28, 36);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(0, -24, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Wednesday
          ctx.fillStyle = '#09090B';
          ctx.strokeStyle = '#8B5CF6';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-10, -10);
          ctx.lineTo(10, -10);
          ctx.lineTo(20, 34);
          ctx.lineTo(-20, 34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#E4E4E7';
          ctx.beginPath();
          ctx.arc(0, -22, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#09090B';
          ctx.fillRect(-14, -22, 4, 24);
          ctx.fillRect(10, -22, 4, 24);
        }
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
