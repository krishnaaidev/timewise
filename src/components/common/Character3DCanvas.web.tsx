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
      if (Math.hypot(e.clientX - x, e.clientY - y) < 55) {
        pausedRef.current = !pausedRef.current;
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const draw3DBlock = (
      x: number,
      y: number,
      w: number,
      h: number,
      depth: number,
      frontTop: string,
      frontBot: string,
      sideCol: string,
      roofCol: string
    ) => {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, frontTop);
      g.addColorStop(1, frontBot);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = sideCol;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + depth, y + depth * 0.45);
      ctx.lineTo(x + w + depth, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + depth, y - depth * 0.2);
      ctx.lineTo(x + w + depth, y + depth * 0.45);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
    };

    const drawSkyline = (
      W: number,
      H: number,
      t: number,
      frontTop: string,
      frontBot: string,
      sideCol: string,
      roofCol: string,
      winCol: string,
      isCastle = false
    ) => {
      const scroll = (t * 42) % 320;
      for (let i = -1; i < Math.ceil(W / 140) + 2; i++) {
        const bx = i * 145 - scroll;
        const bh = H * (0.36 + ((Math.abs(i) % 3) * 0.14));
        const by = H - bh;
        draw3DBlock(bx, by, 102, bh, 22, frontTop, frontBot, sideCol, roofCol);

        if (isCastle) {
          ctx.fillStyle = roofCol;
          ctx.beginPath();
          ctx.moveTo(bx - 4, by);
          ctx.lineTo(bx + 51, by - 48);
          ctx.lineTo(bx + 106, by);
          ctx.closePath();
          ctx.fill();
        }

        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 3; c++) {
            if (by + 28 + r * 36 > H) continue;
            const blink = Math.sin(t * 1.7 + i + r * 0.9 + c) > -0.2;
            ctx.globalAlpha = blink ? 0.72 : 0.14;
            ctx.fillStyle = winCol;
            ctx.fillRect(bx + 16 + c * 28, by + 24 + r * 36, 12, 18);
          }
        }
        ctx.globalAlpha = 1;
      }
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

      // 1. MARVEL HEROES — 3D Stark Skyline + Flying Iron Man
      if (active === 'marvel') {
        drawSkyline(W, H, time, '#2B1221', '#120A12', '#170812', '#471834', '#F59E0B');
        const ix = cxBase + Math.sin(time * 1.3) * 170;
        const iy = H * 0.56 + Math.cos(time * 2.1) * 45;
        charPosRef.current = { x: ix, y: iy };

        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(Math.cos(time * 1.3) * 0.28);
        // Repulsor Jet Trails
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-14, 34);
        ctx.lineTo(-28, 72 + Math.sin(time * 18) * 6);
        ctx.moveTo(14, 34);
        ctx.lineTo(28, 72 + Math.cos(time * 18) * 6);
        ctx.stroke();

        // 3D Crimson-Gold Armor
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

        // Gold Helmet & Arc Reactor
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(0, -24, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-7, -27, 5, 2.5);
        ctx.fillRect(2, -27, 5, 2.5);
        ctx.restore();
      }

      // 2. DORAEMON WORLD — 3D Clouds, Rooftops & Flying Doraemon with Bamboo Copter
      else if (active === 'doraemon') {
        drawSkyline(W, H, time, '#BAE6FD', '#7DD3FC', '#38BDF8', '#0284C7', '#FEF08A');
        const dx = cxBase + Math.sin(time * 1.1) * 160;
        const dy = H * 0.54 + Math.sin(time * 2.2) * 32;
        charPosRef.current = { x: dx, y: dy };

        ctx.save();
        ctx.translate(dx, dy);
        // Spinning Bamboo Copter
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

        // 3D Blue Body & Head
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

        // White Face & 4D Pocket
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, -10, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 14, 13, 0, Math.PI);
        ctx.fill();

        // Red Nose & Golden Bell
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

      // 3. SHINCHAN VIBES — 3D Neighborhood + Bouncing Shinchan
      else if (active === 'sinchan') {
        drawSkyline(W, H, time, '#FDE68A', '#FCD34D', '#F59E0B', '#EF4444', '#FFFFFF');
        const sx = cxBase + Math.sin(time * 1.4) * 150;
        const sy = H * 0.58 - Math.abs(Math.sin(time * 3.1)) * 65;
        charPosRef.current = { x: sx, y: sy };

        ctx.save();
        ctx.translate(sx, sy);
        // Red Shirt & Yellow Shorts
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-13, -6, 26, 22);
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(-13, 16, 26, 12);
        // Round Head & Thick Eyebrows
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

      // 4. OGGY & ROACHES — 3D House + Blue Cat Chasing Cockroaches
      else if (active === 'oggy') {
        drawSkyline(W, H, time, '#1E3A8A', '#0F172A', '#172554', '#2563EB', '#A3E635');
        const ox = cxBase + Math.sin(time * 1.6) * 165;
        const oy = H * 0.58 + Math.cos(time * 3.2) * 26;
        charPosRef.current = { x: ox, y: oy };

        ctx.save();
        ctx.translate(ox, oy);
        const oggyGrad = ctx.createRadialGradient(-4, -10, 4, 0, 0, 28);
        oggyGrad.addColorStop(0, '#60A5FA');
        oggyGrad.addColorStop(1, '#1D4ED8');
        ctx.fillStyle = oggyGrad;
        // Ears + Head + Body
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.lineTo(-20, -44);
        ctx.lineTo(-4, -30);
        ctx.moveTo(16, -24);
        ctx.lineTo(20, -44);
        ctx.lineTo(4, -30);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -18, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, 12, 16, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Big Red Nose
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(0, -16, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. CINDERELLA ROYAL — 3D Castle Spires + Twirling Princess & Carriage
      else if (active === 'cinderella') {
        drawSkyline(W, H, time, '#1E293B', '#0F172A', '#0F172A', '#38BDF8', '#BAE6FD', true);
        const cx = cxBase + Math.sin(time * 0.9) * 140;
        const cy = H * 0.56 + Math.sin(time * 1.8) * 24;
        charPosRef.current = { x: cx, y: cy };

        ctx.save();
        ctx.translate(cx, cy);
        // Glowing Ballgown
        const gownGrad = ctx.createLinearGradient(0, -10, 0, 38);
        gownGrad.addColorStop(0, '#BAE6FD');
        gownGrad.addColorStop(1, '#0284C7');
        ctx.fillStyle = gownGrad;
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(8, -8);
        ctx.lineTo(28, 36);
        ctx.lineTo(-28, 36);
        ctx.closePath();
        ctx.fill();

        // Head & Golden Hair + Tiara
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(0, -24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.moveTo(-8, -32);
        ctx.lineTo(0, -41);
        ctx.lineTo(8, -32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 6. BARBIE DREAM — 3D Pink Dreamhouse + Fashionista & Sparkles
      else if (active === 'barbie') {
        drawSkyline(W, H, time, '#FBCFE8', '#F472B6', '#DB2777', '#EC4899', '#FFFFFF');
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
        ctx.lineTo(20, 34);
        ctx.lineTo(-20, 34);
        ctx.closePath();
        ctx.fill();

        // Blonde Hair & Face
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

      // 7. BATMAN GOTHAM — 3D Gotham + Sweeping Bat-Signal + Caped Dark Knight
      else if (active === 'batman') {
        drawSkyline(W, H, time, '#181C28', '#08090D', '#050609', '#2A3142', '#F59E0B');

        // Sweeping Bat-Signal Searchlight
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(W * 0.25, H);
        const beamX = cxBase + Math.sin(time * 0.8) * 180;
        ctx.lineTo(beamX - 70, H * 0.25);
        ctx.lineTo(beamX + 70, H * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        const bmx = cxBase + Math.sin(time * 1.1) * 145;
        const bmy = H * 0.54 + Math.cos(time * 2.0) * 28;
        charPosRef.current = { x: bmx, y: bmy };

        ctx.save();
        ctx.translate(bmx, bmy);
        // Billowing Cape + Cowl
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

        // Glowing White Eyes
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-6, -24, 4, 2);
        ctx.fillRect(2, -24, 4, 2);
        ctx.restore();
      }

      // 8. HARRY POTTER — 3D Hogwarts Towers + Flying Wizard on Broomstick + Snitch
      else if (active === 'harry_potter') {
        drawSkyline(W, H, time, '#2B1418', '#140B0D', '#0D0607', '#452026', '#FBBF24', true);
        const hx = cxBase + Math.sin(time * 1.2) * 155;
        const hy = H * 0.56 + Math.cos(time * 2.3) * 32;
        charPosRef.current = { x: hx, y: hy };

        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(Math.cos(time * 1.2) * 0.16);
        // Broomstick
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-42, 16);
        ctx.lineTo(36, -6);
        ctx.stroke();
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.moveTo(-42, 16);
        ctx.lineTo(-58, 10);
        ctx.lineTo(-54, 24);
        ctx.closePath();
        ctx.fill();

        // Gryffindor Robes + Head + Glasses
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

        // Winged Golden Snitch Ahead
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(46, -18 + Math.sin(time * 8) * 6, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 9. WEDNESDAY — 3D Nevermore Gothic Spires + Full Moon + Wednesday with Braids
      else if (active === 'wednesday') {
        drawSkyline(W, H, time, '#18181F', '#09090B', '#050507', '#2B2B38', '#8B5CF6', true);
        // Full Moon
        ctx.fillStyle = 'rgba(244, 244, 245, 0.22)';
        ctx.beginPath();
        ctx.arc(W * 0.82, H * 0.24, 48, 0, Math.PI * 2);
        ctx.fill();

        const wx = cxBase + Math.sin(time * 0.9) * 120;
        const wy = H * 0.56 + Math.sin(time * 1.8) * 20;
        charPosRef.current = { x: wx, y: wy };

        ctx.save();
        ctx.translate(wx, wy);
        // Black Dress + Crisp White Collar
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

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-8, -10);
        ctx.lineTo(0, -2);
        ctx.lineTo(8, -10);
        ctx.closePath();
        ctx.fill();

        // Pale Face + Braided Pigtails
        ctx.fillStyle = '#E4E4E7';
        ctx.beginPath();
        ctx.arc(0, -22, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#09090B';
        ctx.fillRect(-14, -22, 4, 24);
        ctx.fillRect(10, -22, 4, 24);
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
