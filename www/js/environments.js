/**
 * Escape the Office - Multiple Office Environments & Biomes Engine
 * Supports 3 distinct floors with custom visuals, furniture, lighting, and mechanics:
 * Floor 1: Startup Open-Plan Office
 * Floor 2: Server Room & IT Dungeon (blinking server LEDs, cyan circuit tiles)
 * Floor 3: Executive Penthouse (polished mahogany/gold marble, laser motion sensors)
 */

export const FLOOR_BIOMES = {
  1: {
    id: "floor_1",
    floorNumber: 1,
    name: "Startup Open-Plan",
    badge: "🏢 Floor 1: Open-Plan Office",
    description: "Startup chaos with standard cubicle bays, whiteboard memos, and breakroom espresso.",
    floorColor: "#1e293b",
    floorDimColor: "#0b1120",
    gridColor: "rgba(255, 255, 255, 0.05)",
    wallFill: "#334155",
    wallStroke: "#475569",
    furnitureFill: "#475569",
    furnitureStroke: "#64748b",
    bossTitle: "Office Manager",
    bossColor: "#ef4444",
    accentColor: "#0ea5e9",
    labels: {
      room1: "BREAKROOM",
      room2: "BOSS OFFICE",
      center: "CUBICLE BAY",
      restroom: "RESTROOMS",
      boardroom: "BOARDROOM",
      exit: "EXIT TURNSTILE"
    },
    lasers: []
  },
  2: {
    id: "floor_2",
    floorNumber: 2,
    name: "IT Server Dungeon",
    badge: "🖥️ Floor 2: IT Server Dungeon",
    description: "Subterranean server farm with humming cooling towers and blinking mainframe racks.",
    floorColor: "#090d18",
    floorDimColor: "#03060d",
    gridColor: "rgba(6, 182, 212, 0.12)",
    wallFill: "#111827",
    wallStroke: "#06b6d4",
    furnitureFill: "#0f172a",
    furnitureStroke: "#0284c7",
    bossTitle: "IT Director",
    bossColor: "#06b6d4",
    accentColor: "#06b6d4",
    labels: {
      room1: "COOLING TOWER",
      room2: "MAINFRAME VAULT",
      center: "SERVER RACKS",
      restroom: "CABLE ROUTE",
      boardroom: "FIBER ARCHIVE",
      exit: "FIREWALL GATE"
    },
    lasers: []
  },
  3: {
    id: "floor_3",
    floorNumber: 3,
    name: "Executive Penthouse",
    badge: "👑 Floor 3: Executive Penthouse",
    description: "High-stakes executive suite with polished mahogany, gold accents, and laser motion sensors.",
    floorColor: "#1a0f16",
    floorDimColor: "#0d060a",
    gridColor: "rgba(245, 158, 11, 0.12)",
    wallFill: "#3b111e",
    wallStroke: "#f59e0b",
    furnitureFill: "#451a24",
    furnitureStroke: "#d97706",
    bossTitle: "Corporate CEO",
    bossColor: "#f59e0b",
    accentColor: "#f59e0b",
    labels: {
      room1: "VIP LOUNGE",
      room2: "CEO PENTHOUSE",
      center: "DIRECTORS BAY",
      restroom: "GOLD VAULT",
      boardroom: "SKYLINE SUITE",
      exit: "HELIPAD ELEVATOR"
    },
    // Laser motion sensors between corridors (trip if player walks through without crouching!)
    lasers: [
      { id: "laser_1", p1: { x: 440, y: 500 }, p2: { x: 1100, y: 500 }, active: true, orientation: "horizontal" },
      { id: "laser_2", p1: { x: 1100, y: 700 }, p2: { x: 1200, y: 700 }, active: true, orientation: "horizontal" },
      { id: "laser_3", p1: { x: 440, y: 750 }, p2: { x: 440, y: 800 }, active: true, orientation: "vertical" }
    ]
  }
};

export class EnvironmentManager {
  /**
   * Determine floor biome based on level number
   * Levels 1-3 = Floor 1, 4-6 = Floor 2, 7-9 = Floor 3, etc.
   */
  static getBiomeForLevel(level = 1) {
    const floorIndex = ((Math.floor((Math.max(1, level) - 1) / 3)) % 3) + 1;
    return FLOOR_BIOMES[floorIndex] || FLOOR_BIOMES[1];
  }

  /**
   * Render custom environment aesthetics, floor tiles, and animated props
   */
  static drawFloorAesthetics(ctx, map, biome, now = Date.now()) {
    // 1. Base floor fill
    ctx.fillStyle = map.isPowerDimmed ? biome.floorDimColor : biome.floorColor;
    ctx.fillRect(0, 0, map.width, map.height);

    // 2. Specialized floor grid & patterns
    ctx.strokeStyle = biome.gridColor;
    ctx.lineWidth = 1;
    const ts = map.tileSize;

    if (biome.floorNumber === 2) {
      // IT Dungeon: Circuit-style grid with glowing node dots
      for (let x = 0; x < map.width; x += ts) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, map.height);
        ctx.stroke();
      }
      for (let y = 0; y < map.height; y += ts) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(map.width, y);
        ctx.stroke();
      }

      // Cable conduit stripes across main hallway
      ctx.save();
      ctx.fillStyle = "rgba(6, 182, 212, 0.08)";
      ctx.fillRect(230, 420, 1000, 60);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.25)";
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(230, 450);
      ctx.lineTo(1230, 450);
      ctx.stroke();
      ctx.restore();

    } else if (biome.floorNumber === 3) {
      // Executive Penthouse: Polished diamond parquet / marble floor lines
      for (let x = 0; x < map.width; x += ts * 2) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, map.height);
        ctx.stroke();
      }
      for (let y = 0; y < map.height; y += ts * 2) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(map.width, y);
        ctx.stroke();
      }

      // Plush velvet runner carpet leading to Boss CEO office
      ctx.save();
      ctx.fillStyle = "rgba(185, 28, 28, 0.35)";
      ctx.fillRect(1000, 100, 200, 300);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(1000, 100, 200, 300);
      ctx.restore();

    } else {
      // Floor 1: Clean corporate grid
      for (let x = 0; x < map.width; x += ts) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, map.height);
        ctx.stroke();
      }
      for (let y = 0; y < map.height; y += ts) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(map.width, y);
        ctx.stroke();
      }
    }

    // 3. Room Title Labels
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.font = "800 22px Outfit, sans-serif";
    ctx.fillText(biome.labels.room1, 120, 240);
    ctx.fillText(biome.labels.room2, 1220, 150);
    ctx.fillText(biome.labels.center, 660, 230);
    ctx.fillText(biome.labels.restroom, 120, 760);
    ctx.fillText(biome.labels.boardroom, 1260, 560);
    ctx.fillText(biome.labels.exit, 1320, 1150);
    ctx.restore();
  }

  /**
   * Draw specialized furniture (animated server racks with blinking LEDs, executive mahogany desks)
   */
  static drawFurniture(ctx, furnitureList, biome, now = Date.now()) {
    for (const f of furnitureList) {
      ctx.fillStyle = biome.furnitureFill;
      ctx.strokeStyle = biome.furnitureStroke;
      ctx.lineWidth = 2;
      ctx.fillRect(f.x, f.y, f.width, f.height);
      ctx.strokeRect(f.x, f.y, f.width, f.height);

      if (biome.floorNumber === 2) {
        // Floor 2: Render animated blinking server rack LEDs & status panels
        const numRacks = Math.max(1, Math.floor(f.width / 45));
        for (let r = 0; r < numRacks; r++) {
          const rx = f.x + r * 45 + 5;
          const ry = f.y + 6;
          // Rack ventilation grille
          ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
          ctx.fillRect(rx, ry, 35, f.height - 12);

          // Blinking LED dots
          const ledPhase = (now / 300 + r * 1.5);
          const isGreen = Math.sin(ledPhase) > 0;
          const isCyan = Math.cos(ledPhase * 1.3) > 0.1;
          const isAmber = Math.sin(ledPhase * 0.7) > 0.6;

          // Green LED
          ctx.fillStyle = isGreen ? "#22c55e" : "#14532d";
          ctx.fillRect(rx + 4, ry + 4, 4, 4);

          // Cyan LED
          ctx.fillStyle = isCyan ? "#06b6d4" : "#164e63";
          ctx.fillRect(rx + 12, ry + 4, 4, 4);

          // Amber Drive Activity LED
          ctx.fillStyle = isAmber ? "#f59e0b" : "#78350f";
          ctx.fillRect(rx + 20, ry + 4, 4, 4);
        }
      } else if (biome.floorNumber === 3) {
        // Floor 3: Gold executive inlay and rich mahogany borders
        ctx.save();
        ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(f.x + 4, f.y + 4, f.width - 8, f.height - 8);
        ctx.restore();
      }
    }
  }

  /**
   * Draw and update Floor 3 Laser Motion Sensors
   */
  static drawLaserSensors(ctx, lasers, now = Date.now()) {
    if (!lasers || lasers.length === 0) return;

    const pulse = 0.65 + Math.sin(now / 150) * 0.35;
    ctx.save();

    for (const l of lasers) {
      if (!l.active) continue;

      // Laser Emitter Nodes
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(l.p1.x, l.p1.y, 6, 0, Math.PI * 2);
      ctx.arc(l.p2.x, l.p2.y, 6, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Pulsing Laser Beam
      ctx.beginPath();
      ctx.moveTo(l.p1.x, l.p1.y);
      ctx.lineTo(l.p2.x, l.p2.y);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.5})`;
      ctx.lineWidth = 3 + pulse * 2;
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12 * pulse;
      ctx.stroke();

      // Core white laser streak
      ctx.beginPath();
      ctx.moveTo(l.p1.x, l.p1.y);
      ctx.lineTo(l.p2.x, l.p2.y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Check if player crosses laser beam while standing (crouching allows sneaking under)
   */
  static checkLaserIntersection(player, lasers) {
    if (!lasers || lasers.length === 0) return false;
    // Crouching players duck under laser sensors safely!
    if (player.isCrouching) return false;

    const r = player.radius;
    for (const l of lasers) {
      if (!l.active) continue;
      const dist = this.distToSegment({ x: player.x, y: player.y }, l.p1, l.p2);
      if (dist < r) {
        return true; // Tripped laser sensor!
      }
    }
    return false;
  }

  static distToSegment(p, v, w) {
    const l2 = (v.x - w.x) * (v.x - w.x) + (v.y - w.y) * (v.y - w.y);
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  }
}

// Attach to window for global access
if (typeof window !== 'undefined') {
  window.EnvironmentManager = EnvironmentManager;
  window.FLOOR_BIOMES = FLOOR_BIOMES;
}
