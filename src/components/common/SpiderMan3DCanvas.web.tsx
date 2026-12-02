import React, { useEffect, useRef } from 'react';
import { Platform, View, StyleSheet } from 'react-native';

interface Building {
  x: number;
  w: number;
  h: number; // height from bottom
  depth: number;
  layer: 0 | 1; // 0 = far, 1 = near
  windows: { rx: number; ry: number; color: string; phase: number }[];
  hasAntenna?: boolean;
  hasWaterTower?: boolean;
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export const SpiderMan3DCanvas: React.FC = () => {
  if (Platform.OS !== 'web') return null;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    paused: false,
    falling: false,
    fallY: 0,
    fallVy: 0,
    respawnAt: 0,
    time: 0,
    scrollOffset: 0,
    spideyX: 0,
    spideyY: 0,
    leftHandX: 0,
    leftHandY: 0,
    rightHandX: 0,
    rightHandY: 0,
    leftAnchorX: 0,
    leftAnchorY: 0,
    rightAnchorX: 0,
    rightAnchorY: 0,
    leftActive: true,
    rightActive: true,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = ['#FBBF24', '#38BDF8', '#FB7185', '#E2E8F0'];
    const makeBuildings = (layer: 0 | 1): Building[] => {
      const list: Building[] = [];
      let cursor = 0;
      for (let i = 0; i < 16; i++) {
        const w = layer === 0 ? 70 + (i % 3) * 28 : 95 + (i % 4) * 32;
        const hRatio = layer === 0 ? 0.55 + (i % 4) * 0.1 : 0.48 + (i % 3) * 0.15;
        const windows: Building['windows'] = [];
        const cols = Math.max(2, Math.floor((w - 20) / 22));
        const rows = layer === 0 ? 6 : 8;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if ((i + r * 3 + c * 7) % 3 !== 0) {
              windows.push({
                rx: 14 + c * 22,
                ry: 24 + r * 30,
                color: palette[(i + r + c) % palette.length],
                phase: (i * 1.3 + r * 0.7 + c * 1.1) % 6.28,
              });
            }
          }
        }
        list.push({
          x: cursor,
          w,
          h: hRatio,
          depth: layer === 0 ? 16 : 26,
          layer,
          windows,
          hasAntenna: i % 3 === 0,
          hasWaterTower: layer === 1 && i % 2 === 1,
        });
        cursor += w + (layer === 0 ? 18 : 26);
      }
      return list;
    };

    const farBuildings = makeBuildings(0);
    const nearBuildings = makeBuildings(1);
    const farSpan = farBuildings.reduce((acc, b) => acc + b.w + 18, 0);
    const nearSpan = nearBuildings.reduce((acc, b) => acc + b.w + 26, 0);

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
      if (target && target.closest('button, a, input, textarea, select, [role="button"]')) {
        return;
      }
      const st = stateRef.current;
      const px = e.clientX;
      const py = e.clientY;

      // 1. Tap Spider-Man -> Pause / Resume
      if (!st.falling && Math.hypot(px - st.spideyX, py - st.spideyY) < 48) {
        st.paused = !st.paused;
        return;
      }

      // 2. Tap either Web Rope -> Cut Rope, Drop & Respawn in 5s
      if (!st.falling) {
        const dLeft = st.leftActive
          ? distToSegment(px, py, st.leftHandX, st.leftHandY, st.leftAnchorX, st.leftAnchorY)
          : 999;
        const dRight = st.rightActive
          ? distToSegment(px, py, st.rightHandX, st.rightHandY, st.rightAnchorX, st.rightAnchorY)
          : 999;

        if (dLeft < 24 || dRight < 24) {
          st.paused = false;
          st.falling = true;
          st.fallY = st.spideyY;
          st.fallVy = 2;
          st.respawnAt = performance.now() + 5000;
        }
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let lastTs = performance.now();

    const drawBuildingLayer = (
      buildings: Building[],
      span: number,
      scroll: number,
      W: number,
      H: number,
      t: number,
      isNear: boolean
    ) => {
      const anchorCandidates: { x: number; y: number }[] = [];
      for (let rep = -1; rep <= 1; rep++) {
        for (const b of buildings) {
          const bx = ((b.x - (scroll % span)) + span * 2) % span + rep * span - 160;
          if (bx > W + 80 || bx + b.w + b.depth < -80) continue;

          const bh = Math.min(H - 85, H * b.h);
          const by = H - bh;

          // Front 3D Facade
          const grad = ctx.createLinearGradient(bx, by, bx, H);
          grad.addColorStop(0, isNear ? '#162242' : '#0E162B');
          grad.addColorStop(1, isNear ? '#090E1A' : '#070B14');
          ctx.fillStyle = grad;
          ctx.fillRect(bx, by, b.w, bh);

          // 3D Right Extruded Side Wall
          ctx.fillStyle = isNear ? '#090E1D' : '#050811';
          ctx.beginPath();
          ctx.moveTo(bx + b.w, by);
          ctx.lineTo(bx + b.w + b.depth, by + b.depth * 0.45);
          ctx.lineTo(bx + b.w + b.depth, H);
          ctx.lineTo(bx + b.w, H);
          ctx.closePath();
          ctx.fill();

          // 3D Rooftop Edge
          ctx.fillStyle = isNear ? '#253766' : '#162242';
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + b.depth, by - b.depth * 0.25);
          ctx.lineTo(bx + b.w + b.depth, by + b.depth * 0.45);
          ctx.lineTo(bx + b.w, by);
          ctx.closePath();
          ctx.fill();

          // Rooftop Water Tower / Antenna
          if (b.hasWaterTower && isNear) {
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(bx + b.w * 0.5 - 12, by - 24, 24, 16);
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx + b.w * 0.5 - 9, by - 8);
            ctx.lineTo(bx + b.w * 0.5 - 12, by);
            ctx.moveTo(bx + b.w * 0.5 + 9, by - 8);
            ctx.lineTo(bx + b.w * 0.5 + 12, by);
            ctx.stroke();
          }
          if (b.hasAntenna) {
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(bx + 18, by);
            ctx.lineTo(bx + 18, by - 26);
            ctx.stroke();
            const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + b.x));
            ctx.fillStyle = `rgba(225, 29, 72, ${pulse})`;
            ctx.beginPath();
            ctx.arc(bx + 18, by - 27, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Blinking Lit Windows
          for (const win of b.windows) {
            if (by + win.ry + 16 > H) continue;
            const blink = Math.sin(t * 1.8 + win.phase) > -0.25;
            ctx.globalAlpha = blink ? (isNear ? 0.78 : 0.4) : 0.12;
            ctx.fillStyle = win.color;
            ctx.fillRect(bx + win.rx, by + win.ry, 11, 15);
          }
          ctx.globalAlpha = 1;

          if (isNear) {
            anchorCandidates.push({ x: bx + b.w * 0.5, y: by });
          }
        }
      }
      return anchorCandidates;
    };

    const drawRealisticSpiderMan = (
      cx: number,
      cy: number,
      tiltRad: number,
      swingPhase: number,
      falling: boolean
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltRad);

      // 3D Shadow / Rim Glow
      ctx.shadowColor = 'rgba(225, 29, 72, 0.35)';
      ctx.shadowBlur = 14;

      const kneeBend = Math.sin(swingPhase) * 8;

      // Back Leg (3D Blue + Red Boot)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-6, 16);
      ctx.lineTo(-22, 34 + kneeBend);
      ctx.lineTo(-30, 52 + kneeBend);
      ctx.stroke();

      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-26, 43 + kneeBend);
      ctx.lineTo(-31, 54 + kneeBend);
      ctx.lineTo(-38, 52 + kneeBend);
      ctx.stroke();

      // Front Leg (Bent Dynamic Jump Pose)
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(6, 16);
      ctx.lineTo(24, 28 - kneeBend * 0.6);
      ctx.lineTo(15, 48 - kneeBend * 0.6);
      ctx.stroke();

      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(19, 38 - kneeBend * 0.6);
      ctx.lineTo(14, 50 - kneeBend * 0.6);
      ctx.lineTo(22, 52 - kneeBend * 0.6);
      ctx.stroke();

      // 3D Torso
      const suitGrad = ctx.createRadialGradient(-4, -4, 3, 0, 4, 26);
      suitGrad.addColorStop(0, '#FB7185');
      suitGrad.addColorStop(0.55, '#E11D48');
      suitGrad.addColorStop(1, '#881337');

      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.moveTo(-13, -12);
      ctx.lineTo(13, -12);
      ctx.lineTo(9, 18);
      ctx.lineTo(-9, 18);
      ctx.closePath();
      ctx.fill();

      // Blue Suit Side Panels
      ctx.fillStyle = '#1E40AF';
      ctx.fillRect(-13, -8, 4, 24);
      ctx.fillRect(9, -8, 4, 24);

      // Chest Spider Emblem
      ctx.fillStyle = '#090E1A';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Left & Right Arms (Reaching up to grip both webs!)
      const lReachX = falling ? -26 : -26;
      const lReachY = falling ? -18 : -34;
      const rReachX = falling ? 26 : 26;
      const rReachY = falling ? -18 : -34;

      ctx.strokeStyle = suitGrad;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-11, -9);
      ctx.lineTo(-20, -22);
      ctx.lineTo(lReachX, lReachY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(11, -9);
      ctx.lineTo(20, -22);
      ctx.lineTo(rReachX, rReachY);
      ctx.stroke();

      // Masked Head (3D Radial Shading + Angular White Eyes)
      const headGrad = ctx.createRadialGradient(-3, -27, 2, 0, -24, 13);
      headGrad.addColorStop(0, '#FB7185');
      headGrad.addColorStop(0.6, '#E11D48');
      headGrad.addColorStop(1, '#881337');

      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -24, 11.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-8, -26);
      ctx.lineTo(-2, -24);
      ctx.lineTo(-6, -20);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(8, -26);
      ctx.lineTo(2, -24);
      ctx.lineTo(6, -20);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Convert local hand offsets to world coordinates for exact rope attachment
      const cos = Math.cos(tiltRad);
      const sin = Math.sin(tiltRad);
      return {
        lx: cx + lReachX * cos - lReachY * sin,
        ly: cy + lReachX * sin + lReachY * cos,
        rx: cx + rReachX * cos - rReachY * sin,
        ry: cy + rReachX * sin + rReachY * cos,
      };
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const st = stateRef.current;
      const W = window.innerWidth;
      const H = window.innerHeight;

      if (st.falling && now >= st.respawnAt) {
        st.falling = false;
        st.fallY = 0;
        st.fallVy = 0;
      }

      if (!st.paused) {
        st.time += dt;
        st.scrollOffset += dt * 78;
      }

      ctx.clearRect(0, 0, W, H);

      // Draw 3D Far & Near Skyline Layers
      drawBuildingLayer(farBuildings, farSpan, st.scrollOffset * 0.4, W, H, st.time, false);
      const anchors = drawBuildingLayer(
        nearBuildings,
        nearSpan,
        st.scrollOffset,
        W,
        H,
        st.time,
        true
      );

      // Pick Left & Right Rooftop Anchors Directly Attached to Visible Buildings
      const centerX = W * 0.56;
      const leftAnchors = anchors
        .filter((a) => a.x < centerX - 30)
        .sort((a, b) => b.x - a.x);
      const rightAnchors = anchors
        .filter((a) => a.x > centerX + 30)
        .sort((a, b) => a.x - b.x);

      const leftAnchor = leftAnchors[0] || { x: centerX - 180, y: H * 0.35 };
      const rightAnchor = rightAnchors[0] || { x: centerX + 180, y: H * 0.35 };

      st.leftAnchorX = leftAnchor.x;
      st.leftAnchorY = leftAnchor.y;
      st.rightAnchorX = rightAnchor.x;
      st.rightAnchorY = rightAnchor.y;

      // Spider-Man Swinging & Jumping Arc Between Left & Right Buildings
      const swingPhase = st.time * 1.45;
      const swingProgress = Math.sin(swingPhase); // -1..1
      const jumpLift = Math.abs(Math.cos(swingPhase)) * 55;

      const targetX = centerX + swingProgress * 115;
      const targetY = Math.max(leftAnchor.y, rightAnchor.y) + 125 - jumpLift;

      if (st.falling) {
        st.fallVy += dt * 1350;
        st.fallY += st.fallVy * dt;
        st.spideyX = targetX;
        st.spideyY = st.fallY;
        st.leftActive = false;
        st.rightActive = false;
      } else {
        st.spideyX = targetX;
        st.spideyY = targetY;
        st.leftActive = true;
        st.rightActive = true;
      }

      const tilt = st.falling ? 0.55 : swingProgress * 0.34;
      const hands = drawRealisticSpiderMan(
        st.spideyX,
        st.spideyY,
        tilt,
        swingPhase,
        st.falling
      );
      st.leftHandX = hands.lx;
      st.leftHandY = hands.ly;
      st.rightHandX = hands.rx;
      st.rightHandY = hands.ry;

      // Draw Both Silk Webs Attached Directly From His Hands to the Building Rooftops
      if (!st.falling) {
        ctx.save();
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.86)';
        ctx.lineWidth = 2;

        // Left Hand Web -> Left Building Rooftop
        ctx.beginPath();
        ctx.moveTo(hands.lx, hands.ly);
        ctx.lineTo(leftAnchor.x, leftAnchor.y);
        ctx.stroke();

        // Right Hand Web -> Right Building Rooftop
        ctx.beginPath();
        ctx.moveTo(hands.rx, hands.ry);
        ctx.lineTo(rightAnchor.x, rightAnchor.y);
        ctx.stroke();

        // Glowing Web Anchor Nodes on Both Buildings
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(leftAnchor.x, leftAnchor.y, 4, 0, Math.PI * 2);
        ctx.arc(rightAnchor.x, rightAnchor.y, 4, 0, Math.PI * 2);
        ctx.fill();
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
