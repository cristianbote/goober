// Peanut shape in a 24x24 box, standing upright. Shared by canvas and svg.
export const PEANUT_PATH =
    'M8.7 12C7.6 11.2 7 10.2 7 8.4a5 5 0 0 1 10 0c0 1.8-.6 2.8-1.7 3.6 1.1.8 1.7 1.8 1.7 3.6a5 5 0 0 1-10 0c0-1.8.6-2.8 1.7-3.6Z';

export const WORLD = { w: 150, h: 380, head: 70, r: 10, corner: 26 };

// Collision radius against the glass. A little bigger than the peanut so it never touches the line.
const PAD = 2.5;

const G = 1500;
const DT = 1 / 60;

export const makeWorld = () => ({ bodies: [], quiet: 0 });

export const spawn = (world, seed) => {
    const { w, r } = WORLD;
    const frac = (n) => n - Math.floor(n);
    world.bodies.push({
        x: r + (w - 2 * r) * frac(Math.sin(seed * 12.9898) * 43758.5453),
        y: -WORLD.head + WORLD.r + 4,
        vx: Math.sin(seed * 7.1) * 40,
        vy: 0,
        a: seed * 2.4,
        va: Math.sin(seed * 3.3) * 2
    });
    world.quiet = 0;
};

// A click in world coordinates. Everything hops a little, peanuts near the click are shoved away from it.
export const poke = (world, x, y) => {
    for (const p of world.bodies) {
        const dx = p.x - x;
        const dy = p.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const near = Math.max(0, 1 - d / 200);
        const push = 380 * near * near;
        p.vx += (dx / d) * push + (Math.random() - 0.5) * 140;
        p.vy = Math.max(p.vy + (dy / d) * push - (320 + 260 * near), -820);
        p.va += (Math.random() - 0.5) * 14;
    }
    world.quiet = 0;
};

const bound = (p) => {
    const { w, h, r, corner: c } = WORLD;
    const m = r + PAD;
    if (p.x < m) {
        p.x = m;
        p.vx = Math.abs(p.vx) * 0.3;
    }
    if (p.x > w - m) {
        p.x = w - m;
        p.vx = -Math.abs(p.vx) * 0.3;
    }
    if (p.y > h - m) {
        p.y = h - m;
        p.vy = -Math.abs(p.vy) * 0.2;
        p.vx *= 0.85;
        p.va *= 0.8;
    }
    // Rounded bottom corners: stay inside the arc the glass is drawn with.
    if (p.y > h - c) {
        const cx = p.x < c ? c : p.x > w - c ? w - c : null;
        if (cx !== null) {
            const dx = p.x - cx;
            const dy = p.y - (h - c);
            const d = Math.hypot(dx, dy);
            const max = c - m + 4;
            if (d > max) {
                const nx = dx / d;
                const ny = dy / d;
                p.x = cx + nx * max;
                p.y = h - c + ny * max;
                const out = p.vx * nx + p.vy * ny;
                if (out > 0) {
                    p.vx -= out * nx * 1.3;
                    p.vy -= out * ny * 1.3;
                }
            }
        }
    }
};

export const step = (world) => {
    const { w, h, r } = WORLD;
    const b = world.bodies;
    let moved = 0;

    for (const p of b) {
        p.px = p.x;
        p.py = p.y;
        p.vy += G * DT;
        p.x += p.vx * DT;
        p.y += p.vy * DT;
        p.a += p.va * DT;
        bound(p);
    }

    for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < b.length; i++) {
            for (let j = i + 1; j < b.length; j++) {
                const p = b[i];
                const q = b[j];
                const dx = q.x - p.x;
                const dy = q.y - p.y;
                const min = r * 2;
                if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
                const d2 = dx * dx + dy * dy;
                if (d2 >= min * min || d2 === 0) continue;
                const d = Math.sqrt(d2);
                const nx = dx / d;
                const ny = dy / d;
                const push = (min - d) / 2;
                p.x -= nx * push;
                p.y -= ny * push;
                q.x += nx * push;
                q.y += ny * push;
                const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
                if (rel < 0) {
                    const j2 = -rel * 0.6;
                    p.vx -= nx * j2;
                    p.vy -= ny * j2;
                    q.vx += nx * j2;
                    q.vy += ny * j2;
                    p.va += -ny * rel * 0.01;
                    q.va += ny * rel * 0.01;
                }
            }
        }
    }

    for (const p of b) {
        bound(p);
        p.vx *= 0.995;
        p.va *= 0.97;
        moved += Math.abs(p.x - p.px) + Math.abs(p.y - p.py);
    }
    world.quiet = moved / Math.max(1, b.length) < 0.12 ? world.quiet + 1 : 0;
};

let path;

export const draw = (ctx, world, px, theme) => {
    const { w, h, head, r } = WORLD;
    ctx.save();
    ctx.scale(px, px);
    ctx.translate(0, head);

    path = path || new Path2D(PEANUT_PATH);
    const sc = (r * 2.1) / 17.2;
    ctx.lineJoin = 'round';
    for (const p of world.bodies) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.scale(sc, sc);
        ctx.translate(-12, -12);
        ctx.fillStyle = theme.shell;
        ctx.fill(path);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = theme.ink;
        ctx.stroke(path);
        ctx.fillStyle = theme.ink;
        ctx.globalAlpha = 0.45;
        for (const [x, y] of [
            [10.4, 7.6],
            [13.6, 9.6],
            [10.6, 15.4],
            [13.4, 17.4]
        ]) {
            ctx.beginPath();
            ctx.arc(x, y, 0.55, 0, 6.3);
            ctx.fill();
        }
        ctx.restore();
    }

    ctx.strokeStyle = theme.glass;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const c = WORLD.corner;
    ctx.beginPath();
    ctx.moveTo(-1.5, 0);
    ctx.lineTo(-1.5, h - c);
    ctx.quadraticCurveTo(-1.5, h + 1.5, c - 1.5, h + 1.5);
    ctx.lineTo(w - c + 1.5, h + 1.5);
    ctx.quadraticCurveTo(w + 1.5, h + 1.5, w + 1.5, h - c);
    ctx.lineTo(w + 1.5, 0);
    ctx.stroke();
    ctx.restore();
};
