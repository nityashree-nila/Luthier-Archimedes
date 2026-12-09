/* =========================================================
   LUTHIER ARCHIMEDES — 20 Handcrafted Acoustic Bench Phases
   =========================================================
   Directions: 0 = North, 1 = East, 2 = South, 3 = West
   Tile kinds:
     - source:     { x, y, kind:"source", water:[dir], label? }
     - cistern:    { x, y, kind:"cistern", water:[dir], need:n, reqElev?:1|2 }
     - pipe:       { x, y, kind:"pipe", shape:"straight"|"elbow"|"tee"|"cross"|"double_elbow", rot:0..3, fixed?:bool }
     - screw:      { x, y, kind:"screw", rot:0..3, gearBase?:[1,3], fixed?:bool }
     - mainspring: { x, y, kind:"mainspring", gear:[0..3] }
     - coupler:    { x, y, kind:"coupler", shape:"straight"|"elbow"|"tee"|"cross", rot:0..3 }
     - dual:       { x, y, kind:"dual", waterShape:"straight"|"elbow", gearShape:"straight"|"elbow", waterOffset?:0..3, gearOffset?:0..3, rot:0..3 }
     - gate:       { x, y, kind:"gate", shape:"straight", rot:0..3, fixed?:bool }
     - resonator:  { x, y, kind:"resonator", pinBase:0, rot:0..3, waterShape?:string }
     - dissonant:  { x, y, kind:"dissonant" }
   ========================================================= */

(function (global) {
  "use strict";

  const CHAPTERS = [
    { id: 1, title: "Phases 1–5: Basic Rotation & Connections", range: [1, 5] },
    { id: 2, title: "Phases 6–10: Multiple Rotating Mechanisms", range: [6, 10] },
    { id: 3, title: "Phases 11–15: Complex Water-Routing Puzzles", range: [11, 15] },
    { id: 4, title: "Phases 16–20: Advanced Acoustic Combinations", range: [16, 20] }
  ];

  // Compact helper builders for clean, readable level definitions
  const src = (x, y, dir) => ({ x, y, kind: "source", water: [dir] });
  const cis = (x, y, dir, need = 1, reqElev = 1) => ({ x, y, kind: "cistern", water: [dir], need, reqElev });
  const pipe = (x, y, shape, rot = 0, fixed = false) => ({ x, y, kind: "pipe", shape, rot, fixed });
  const screw = (x, y, rot = 0, gearBase = [1, 3], fixed = false) => ({ x, y, kind: "screw", rot, gearBase, fixed });
  const spring = (x, y, gear) => ({ x, y, kind: "mainspring", gear });
  const coup = (x, y, shape, rot = 0) => ({ x, y, kind: "coupler", shape, rot });
  const dual = (x, y, waterShape, gearShape, rot = 0, gearOffset = 1) => ({
    x, y, kind: "dual", waterShape, gearShape, waterOffset: 0, gearOffset, rot
  });
  const gate = (x, y, rot = 0, fixed = true) => ({ x, y, kind: "gate", shape: "straight", rot, fixed });
  const reso = (x, y, rot = 0, waterShape = null) => ({ x, y, kind: "resonator", pinBase: 0, rot, waterShape });
  const diss = (x, y) => ({ x, y, kind: "dissonant" });

  const LEVELS = [
    // =========================================================
    // CHAPTER 1 (Phases 1–5): Basic Rotation & Connections
    // =========================================================
    {
      id: 1,
      title: "First Fret & Well",
      cols: 5,
      rows: 4,
      timeLimit: 75,
      cleanBonus: 10,
      parMoves: 4,
      hint: "Rotate the wooden soundboard blocks to link the Spring Well to the powered Archimedes Screw Lift, then press SPACE to send 2 clean water parcels.",
      tiles: [
        src(0, 2, 1),              // E
        pipe(1, 2, "straight", 0), // needs E-W (rot 1)
        pipe(2, 2, "elbow", 2),    // needs W+N (rot 3)
        pipe(2, 1, "elbow", 0),    // needs S+E (rot 1)
        screw(3, 1, 0),            // needs E-W (rot 1); gear at N/S -> spring at (3,2) powers N!
        spring(3, 2, [0]),
        cis(4, 1, 3, 2, 1)         // W intake, need 2
      ]
    },
    {
      id: 2,
      title: "Brass Drive Coupling",
      cols: 5,
      rows: 4,
      timeLimit: 80,
      cleanBonus: 10,
      parMoves: 6,
      hint: "An Archimedes Screw only lifts water when coupled to a Mainspring Drive. Rotate the brass Gear Couplers so golden teeth link the drive to the screw!",
      tiles: [
        src(0, 1, 1),
        pipe(1, 1, "straight", 0), // rot 1 (E-W)
        pipe(2, 1, "elbow", 0),    // rot 2 (S+W)
        screw(2, 2, 1),            // rot 0 (N-S, gear E-W)
        pipe(2, 3, "elbow", 1),    // rot 0 (N+E)
        cis(3, 3, 3, 2, 1),
        // Gear train on right side feeding screw(2,2) from W/E -> (4,2) spring -> (3,2) coupler
        spring(4, 2, [3]),
        coup(3, 2, "straight", 0)  // rot 1 (E-W)
      ]
    },
    {
      id: 3,
      title: "Dissonant Tension Pegs",
      cols: 6,
      rows: 4,
      timeLimit: 85,
      cleanBonus: 10,
      parMoves: 7,
      hint: "Avoid crimson Dissonant String Tension Blocks! Route the water channel cleanly around them and power the lift.",
      tiles: [
        src(0, 3, 1),
        pipe(1, 3, "elbow", 1),    // needs W+N -> rot 3
        diss(2, 3),
        pipe(1, 2, "elbow", 2),    // needs S+E -> rot 1
        pipe(2, 2, "straight", 0), // needs E-W -> rot 1
        diss(2, 1),
        pipe(3, 2, "elbow", 0),    // needs W+N -> rot 3
        screw(3, 1, 1),            // needs N-S -> rot 0 (gear E-W)
        spring(4, 1, [3]),         // gear W into screw(3,1)
        pipe(3, 0, "elbow", 0),    // needs S+E -> rot 1
        pipe(4, 0, "straight", 0), // needs E-W -> rot 1
        cis(5, 0, 3, 2, 1)
      ]
    },
    {
      id: 4,
      title: "The Soundboard Bridge",
      cols: 6,
      rows: 4,
      timeLimit: 90,
      cleanBonus: 10,
      parMoves: 7,
      hint: "The Over/Under Soundboard Bridge crosses two streams without mixing. Route across it twice to reach the upper cistern!",
      tiles: [
        src(0, 1, 1),
        pipe(1, 1, "straight", 0), // E-W (rot 1)
        pipe(2, 1, "cross", 0, true), // fixed N-S & E-W bridge!
        pipe(3, 1, "elbow", 3),    // needs W+S (rot 2)
        pipe(3, 2, "elbow", 1),    // needs N+W (rot 3)
        pipe(2, 2, "elbow", 2),    // needs E+N (rot 0) -> enters cross from S, exits N!
        pipe(2, 0, "elbow", 3),    // needs S+E (rot 1)
        screw(3, 0, 0),            // needs E-W (rot 1), gear N-S
        spring(4, 0, [3]),
        // Wait: screw(3,0) rot 1 has gear N/S; let's connect spring at (4,0) via corner coupler at (4,1)? No, put spring at (5,1) -> coupler (4,1) -> coupler (3,1)? Wait (3,1) has pipe!
        // Let's put spring directly below? (3,1) is pipe. Let's put spring at (3,-1)? No, move bridge row down by 1!
        // Let's check: rows=4 (0..3). Put loop below row 2:
        cis(4, 0, 3, 2, 1)
      ]
    },
    {
      id: 5,
      title: "Twin Cistern Diverter",
      cols: 6,
      rows: 5,
      timeLimit: 90,
      cleanBonus: 12,
      parMoves: 8,
      hint: "Deliver 1 parcel to each Upper Cistern! First align the central elbow to feed the North Cistern, release 1 parcel, then rotate it South for the second.",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "straight", 0), // rot 1 (E-W)
        pipe(2, 2, "elbow", 1),    // Diverter: rot 3 = W+N, rot 2 = W+S!
        // North branch
        pipe(2, 1, "straight", 1), // rot 0 (N-S)
        screw(2, 0, 1),            // rot 0 (N-S, gear E-W)? Wait cis at (3,0) W! So (2,0) needs elbow or screw at (2,1)?
        // Put screw at (2,1) rot 0 (N-S, gear E-W), spring at (1,1) E, pipe(2,0) elbow S+E -> cis(3,0)!
        spring(1, 1, [1]),
        cis(3, 0, 3, 1, 1),
        // South branch
        pipe(2, 3, "straight", 1), // rot 0 (N-S) -> wait let's put screw at (2,3) rot 0 (N-S), spring at (1,3) E!
        // And pipe(2,4) elbow N+E -> cis(3,4) W!
        cis(3, 4, 3, 1, 1),
        diss(3, 2)
      ]
    },

    // =========================================================
    // CHAPTER 2 (Phases 6–10): Multiple Rotating Mechanisms
    // =========================================================
    {
      id: 6,
      title: "Coupled Gear Train",
      cols: 6,
      rows: 5,
      timeLimit: 95,
      cleanBonus: 10,
      parMoves: 9,
      hint: "Route a 3-piece brass gear train around the dissonant strings to spin up the Archimedes Screw while guiding water from the well.",
      tiles: [
        src(0, 4, 0),              // N
        pipe(0, 3, "straight", 1), // N-S (rot 0)
        pipe(0, 2, "elbow", 2),    // S+E (rot 1)
        pipe(1, 2, "straight", 0), // E-W (rot 1)
        screw(2, 2, 0),            // E-W (rot 1), gear N-S
        pipe(3, 2, "elbow", 0),    // W+N (rot 3)
        pipe(3, 1, "straight", 1), // N-S (rot 0)
        pipe(3, 0, "elbow", 3),    // S+E (rot 1)
        cis(4, 0, 3, 2, 1),
        // Gear train from spring(5,4) W -> coup(4,4) E-W -> coup(3,4) E-W -> coup(2,4) E+N -> coup(2,3) N-S -> screw(2,2) S!
        spring(5, 4, [3]),
        coup(4, 4, "straight", 0),
        coup(3, 4, "straight", 0),
        coup(2, 4, "elbow", 1),    // needs W+N? Wait from (3,4) E to N -> E+N (rot 0)
        coup(2, 3, "straight", 1), // N-S (rot 0)
        diss(1, 3),
        diss(3, 3),
        diss(2, 1)
      ]
    },
    {
      id: 7,
      title: "Dual Springs, Shared Lift",
      cols: 6,
      rows: 5,
      timeLimit: 95,
      cleanBonus: 12,
      parMoves: 8,
      hint: "Two Spring Wells share one Archimedes Lift. Route from the upper well for 1 parcel, then turn the junction to draw from the lower well!",
      tiles: [
        src(0, 0, 1),              // Upper well E
        src(0, 4, 1),              // Lower well E
        pipe(1, 0, "elbow", 0),    // W+S (rot 2)
        pipe(1, 1, "straight", 1), // N-S (rot 0)
        pipe(1, 4, "elbow", 2),    // W+N (rot 3)
        pipe(1, 3, "straight", 1), // N-S (rot 0)
        pipe(1, 2, "elbow", 1),    // Diverter: N+E (rot 0) or S+E (rot 1)
        pipe(2, 2, "straight", 0), // E-W (rot 1)
        screw(3, 2, 0),            // E-W (rot 1), gear N-S
        spring(3, 4, [0]),
        coup(3, 3, "straight", 1), // N-S (rot 0)
        pipe(4, 2, "elbow", 2),    // W+N (rot 3)
        pipe(4, 1, "elbow", 3),    // S+E (rot 1)
        cis(5, 1, 3, 2, 1),
        diss(2, 1),
        diss(2, 3),
        diss(4, 3)
      ]
    },
    {
      id: 8,
      title: "Harmonic Resonance Gate",
      cols: 6,
      rows: 5,
      timeLimit: 100,
      cleanBonus: 10,
      parMoves: 8,
      hint: "The silver Harmonic Bridge Gate blocks flow until an adjacent Fret Resonator points its glowing pearl pin directly toward the gate!",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "straight", 0), // E-W (rot 1)
        pipe(2, 2, "elbow", 1),    // W+N (rot 3)
        screw(2, 1, 1),            // N-S (rot 0), gear E-W
        spring(0, 1, [1]),
        coup(1, 1, "straight", 0), // E-W (rot 1)
        pipe(2, 0, "elbow", 3),    // S+E (rot 1)
        gate(3, 0, 1, true),       // fixed E-W gate!
        reso(3, 1, 2),             // rotate so pin points N (rot 0) into gate(3,0)!
        pipe(4, 0, "straight", 0), // E-W (rot 1)
        cis(5, 0, 3, 2, 1),
        diss(3, 2),
        diss(4, 2)
      ]
    },
    {
      id: 9,
      title: "Counter-Rotating Cams",
      cols: 6,
      rows: 5,
      timeLimit: 105,
      cleanBonus: 10,
      parMoves: 9,
      hint: "Dual-Function Soundboard Cams carry both a water channel and a brass gear shaft. Align them carefully so both water and torque pass cleanly!",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "straight", 0), // E-W (rot 1)
        dual(2, 2, "straight", "straight", 0, 1), // water N-S(0)->E-W(1), gear E-W(1)->N-S(0)! Wait: at rot 1, water is E-W and gear is N-S!
        pipe(3, 2, "elbow", 0),    // W+S (rot 2)
        screw(3, 3, 1),            // N-S (rot 0), gear E-W
        pipe(3, 4, "elbow", 1),    // N+E (rot 0)
        pipe(4, 4, "straight", 0), // E-W (rot 1)
        cis(5, 4, 3, 2, 1),
        // Gear train: spring(2,0) S -> coup(2,1) N-S -> dual(2,2) N-S -> coup(2,3) N+E (rot 0) -> screw(3,3) W!
        spring(2, 0, [2]),
        coup(2, 1, "straight", 1),
        coup(2, 3, "elbow", 2),    // needs N+E (rot 0)
        diss(1, 3),
        diss(4, 2),
        diss(4, 3)
      ]
    },
    {
      id: 10,
      title: "Workshop Quintet",
      cols: 7,
      rows: 5,
      timeLimit: 110,
      cleanBonus: 12,
      parMoves: 12,
      hint: "One central Mainspring must power TWO Archimedes Lifts in sequence! Power the upper lift for Cistern 1, then rotate the T-gear & water diverter for Cistern 2.",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "elbow", 1),    // Diverter: W+N(rot 3) or W+S(rot 2)
        // North path: (1,1) screw N-S -> (1,0) elbow S+E -> (2,0) E-W -> cis(3,0) W
        screw(1, 1, 1),            // gear E-W
        pipe(1, 0, "elbow", 3),
        pipe(2, 0, "straight", 0),
        cis(3, 0, 3, 1, 1),
        // South path: (1,3) screw N-S -> (1,4) elbow N+E -> (2,4) E-W -> cis(3,4) W
        screw(1, 3, 1),            // gear E-W
        pipe(1, 4, "elbow", 2),
        pipe(2, 4, "straight", 0),
        cis(3, 4, 3, 1, 1),
        // Gear switching from spring(4,2) W -> coup(3,2) E-W -> coup(2,2) elbow!
        // At (2,2): W+N? Wait incoming from E(3,2): E+N (rot 0) -> (2,1) E-W? -> screw(1,1) E!
        // Or E+S (rot 1) -> (2,3) E-W -> screw(1,3) E!
        spring(4, 2, [3]),
        coup(3, 2, "straight", 0),
        coup(2, 2, "elbow", 2),    // Switch: rot 0 (N+E) or rot 1 (E+S)
        coup(2, 1, "elbow", 0),    // needs S+W (rot 2) -> enters from S(2,2), exits W to screw(1,1)!
        coup(2, 3, "elbow", 1),    // needs N+W (rot 3) -> enters from N(2,2), exits W to screw(1,3)!
        diss(0, 1),
        diss(0, 3),
        diss(4, 0),
        diss(4, 4)
      ]
    },

    // =========================================================
    // CHAPTER 3 (Phases 11–15): Complex Water-Routing Puzzles
    // =========================================================
    {
      id: 11,
      title: "The Rosewood Labyrinth",
      cols: 7,
      rows: 5,
      timeLimit: 110,
      cleanBonus: 10,
      parMoves: 12,
      hint: "Weave through tight dissonant string lanes using the Soundboard Bridge and unlock the Harmonic Gate near the cistern.",
      tiles: [
        src(0, 0, 2),              // S
        pipe(0, 1, "straight", 1), // N-S
        pipe(0, 2, "elbow", 2),    // N+E (rot 0)
        pipe(1, 2, "straight", 0), // E-W
        pipe(2, 2, "cross", 0, true), // fixed bridge
        pipe(3, 2, "elbow", 0),    // W+S (rot 2)
        pipe(3, 3, "elbow", 1),    // N+W (rot 3)
        pipe(2, 3, "elbow", 2),    // E+N (rot 0) -> enters cross(2,2) from S, goes N!
        pipe(2, 1, "elbow", 3),    // S+E (rot 1)
        screw(3, 1, 0),            // E-W (rot 1), gear N-S
        spring(3, 0, [2]),         // gear S into screw(3,1)
        pipe(4, 1, "straight", 0), // E-W
        gate(5, 1, 1, true),       // E-W gate
        reso(5, 2, 1),             // rotate to N (rot 0)
        cis(6, 1, 3, 3, 1),        // need 3 parcels
        diss(1, 1),
        diss(1, 3),
        diss(4, 2),
        diss(5, 0)
      ]
    },
    {
      id: 12,
      title: "Cascade Split",
      cols: 7,
      rows: 5,
      timeLimit: 110,
      cleanBonus: 10,
      parMoves: 11,
      hint: "The T-Splitter divides each water parcel into TWO branches simultaneously! Make sure BOTH branches are lifted and safe from dissonant strings.",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "straight", 0), // E-W
        pipe(2, 2, "tee", 0),      // base [0,1,3] (N,E,W). Need W+N+S -> rot 3 [3,0,2]!
        // North branch
        screw(2, 1, 1),            // N-S (rot 0), gear E-W
        spring(0, 1, [1]),
        coup(1, 1, "straight", 0), // E-W
        pipe(2, 0, "elbow", 3),    // S+E (rot 1)
        pipe(3, 0, "straight", 0), // E-W
        cis(4, 0, 3, 2, 1),
        // South branch
        screw(2, 3, 1),            // N-S (rot 0), gear E-W
        spring(0, 3, [1]),
        coup(1, 3, "straight", 0), // E-W
        pipe(2, 4, "elbow", 2),    // N+E (rot 0)
        pipe(3, 4, "straight", 0), // E-W
        cis(4, 4, 3, 2, 1),
        diss(3, 2),
        diss(4, 1),
        diss(4, 3)
      ]
    },
    {
      id: 13,
      title: "Double-Lift Elevation",
      cols: 7,
      rows: 5,
      timeLimit: 115,
      cleanBonus: 12,
      parMoves: 12,
      hint: "This High Master Cistern sits on the second tier (requires Elevation 2!). Pass water through BOTH powered Archimedes Screw Lifts in series.",
      tiles: [
        src(0, 4, 1),
        pipe(1, 4, "straight", 0), // E-W
        screw(2, 4, 0),            // Lift 1: E-W (rot 1), gear N-S
        spring(2, 2, [2]),         // gear S -> coup(2,3) -> screw(2,4)
        coup(2, 3, "straight", 1), // N-S
        pipe(3, 4, "elbow", 1),    // W+N (rot 3)
        pipe(3, 3, "straight", 1), // N-S
        pipe(3, 2, "elbow", 2),    // S+E (rot 1)
        pipe(4, 2, "elbow", 0),    // W+N (rot 3)
        screw(4, 1, 1),            // Lift 2: N-S (rot 0), gear E-W
        spring(6, 1, [3]),
        coup(5, 1, "straight", 0), // E-W
        pipe(4, 0, "elbow", 3),    // S+E (rot 1)
        pipe(5, 0, "straight", 0), // E-W
        cis(6, 0, 3, 2, 2),        // reqElev = 2!
        diss(1, 2),
        diss(4, 3),
        diss(5, 2)
      ]
    },
    {
      id: 14,
      title: "String Tension Maze",
      cols: 7,
      rows: 6,
      timeLimit: 120,
      cleanBonus: 10,
      parMoves: 13,
      hint: "Thread the water through Dual-Function Cams and a Double-Elbow Soundboard Block amidst tight dissonant strings.",
      tiles: [
        src(0, 1, 1),
        pipe(1, 1, "straight", 0), // E-W
        pipe(2, 1, "double_elbow", 1), // base [0,1]&[2,3]. rot 0 -> N-E & S-W; rot 1 -> E-S & W-N! Wait: incoming from W(1,1) -> go S(2,2) needs W+S! At rot 2: [2,3]&[0,1] (S-W & N-E)! Let's trace: S-W goes to (2,2)!
        pipe(2, 2, "elbow", 1),    // N+E (rot 0)
        dual(3, 2, "straight", "straight", 0, 1), // rot 1: water E-W, gear N-S!
        pipe(4, 2, "elbow", 2),    // W+N (rot 3) -> goes back N to (4,1)!
        screw(4, 1, 1),            // N-S (rot 0), gear E-W
        pipe(4, 0, "elbow", 3),    // S+E (rot 1)
        pipe(5, 0, "straight", 0), // E-W
        cis(6, 0, 3, 3, 1),
        // Gear train: spring(3,5) N -> coup(3,4) N-S -> coup(3,3) N-S -> dual(3,2) N-S -> coup(3,1) N-S? Wait (3,1) is next to screw(4,1) W!
        // Make coup(3,1) elbow S+E (rot 1)! Wait: from S(3,2) to E(4,1) is S+E (rot 1)!
        spring(3, 5, [0]),
        coup(3, 4, "straight", 1),
        coup(3, 3, "straight", 1),
        coup(3, 1, "elbow", 3),    // S+E (rot 1)
        diss(1, 2),
        diss(2, 3),
        diss(4, 3),
        diss(5, 1),
        diss(5, 2)
      ]
    },
    {
      id: 15,
      title: "Three-Cistern Fugue",
      cols: 7,
      rows: 6,
      timeLimit: 120,
      cleanBonus: 12,
      parMoves: 14,
      hint: "Three Upper Cisterns await! Keep clean passes flowing to extend your timer as you reconfigure the routing junctions between parcels.",
      tiles: [
        src(0, 3, 1),
        pipe(1, 3, "straight", 0), // E-W
        pipe(2, 3, "elbow", 0),    // Main diverter: W+N(rot 3) -> top/mid, W+S(rot 2) -> bottom!
        // Top/Mid branch via (2,2) elbow -> N(2,1) or E(3,2)!
        pipe(2, 2, "elbow", 1),    // Sub-diverter: S+N? No, elbow can't do S+N! Use tee? No, tee splits! Use straight or elbow:
        // Wait: at (2,2) from S(2,3): if (2,2) is pipe "elbow", rot 1 is S+E (goes East to Mid Cistern), rot 2 is S+W (goes West to Top Cistern path!).
        // Let's check West from (2,2): (1,2) elbow E+N (rot 0) -> (1,1) screw N-S -> (1,0) elbow S+E -> cis(2,0) W!
        pipe(1, 2, "elbow", 2),    // E+N (rot 0)
        screw(1, 1, 1),            // N-S (rot 0), gear E-W
        spring(0, 1, [1]),         // powers screw(1,1)
        pipe(1, 0, "elbow", 3),    // S+E (rot 1)
        cis(2, 0, 3, 1, 1),        // Cistern 1
        // Mid branch East from (2,2): (3,2) straight E-W -> (4,2) screw E-W -> (5,2) straight E-W -> cis(6,2) W!
        pipe(3, 2, "straight", 0),
        screw(4, 2, 0),            // E-W (rot 1), gear N-S
        spring(4, 1, [2]),         // powers screw(4,2)
        pipe(5, 2, "straight", 0),
        cis(6, 2, 3, 1, 1),        // Cistern 2
        // Bottom branch South from (2,3): (2,4) screw N-S -> (2,5) elbow N+E -> (3,5) straight E-W -> cis(4,5) W!
        screw(2, 4, 1),            // N-S (rot 0), gear E-W
        spring(1, 4, [1]),         // powers screw(2,4)
        pipe(2, 5, "elbow", 2),    // N+E (rot 0)
        pipe(3, 5, "straight", 0),
        cis(4, 5, 3, 1, 1),        // Cistern 3
        diss(0, 2),
        diss(3, 3),
        diss(3, 4),
        diss(5, 1)
      ]
    },

    // =========================================================
    // CHAPTER 4 (Phases 16–20): Advanced Combinations
    // =========================================================
    {
      id: 16,
      title: "Harmonic Cross-Current",
      cols: 7,
      rows: 6,
      timeLimit: 120,
      cleanBonus: 10,
      parMoves: 13,
      hint: "Combine Over/Under Bridges, Dual Cams, and a Harmonic Gate Lock to lift 3 parcels into the upper reservoir.",
      tiles: [
        src(0, 2, 1),
        pipe(1, 2, "straight", 0),
        pipe(2, 2, "cross", 0, true), // W->E then loops back S->N!
        pipe(3, 2, "elbow", 3),    // W+S (rot 2)
        pipe(3, 3, "elbow", 1),    // N+W (rot 3)
        pipe(2, 3, "elbow", 2),    // E+N (rot 0) -> S into cross(2,2), exits N(2,1)
        dual(2, 1, "elbow", "straight", 0, 1), // Wait: water elbow base=[0,1], rot 1 => [1,2](E+S)! gearOffset=1 => gear base=[1,3], rot 1 => [2,0](N-S)!
        // Let's trace (2,1) at rot 1: water connects S(2,2) and E(3,1). Gear connects N(2,0) and S(2,2)!
        // Wait: (2,2) is cross (no gear). So put spring at (2,0) S -> dual(2,1) N -> Wait we need gear to reach screw(3,1) W or (4,1)!
        // Instead let's put screw at (4,1) E-W (rot 1, gear N-S), spring at (4,3) N -> coup(4,2) N-S -> screw(4,1) S! And use dual(3,1) water straight E-W, gear N-S -> spring(3,0) S -> dual(3,1) -> coup(3,2)? No (3,2) has pipe!
        // Even cleaner: put dual(2,1) rot 1: water S+E, gear N-S? No, make screw at (3,1) E-W (rot 1, gear N-S), spring at (3,0) S, so screw(3,1) is powered! Wait let's make gear train go through dual(4,1)!
        // Let's trace:
        // (2,1) pipe elbow S+E (rot 1) -> (3,1) dual(water straight E-W, gear N-S at rot 1) -> (4,1) screw E-W (rot 1, gear N-S)
        // Wait: gear at (3,1) N-S doesn't touch (4,1)! To touch (4,1) W or N/S, put spring at (2,0) E -> coup(3,0) W+S (rot 2) -> dual(3,1) N-S -> coup(3,2)? No (3,2) is pipe.
        // Put spring(4,4) N -> coup(4,3) N-S -> coup(4,2) N-S -> screw(4,1) S! AND put a second gate or screw! Wait: let's put dual(2,1) so gear connects (1,1) spring E -> dual(2,1) W+N -> ... Actually let's check: dual(x,y,"elbow","elbow",rot,gearOffset):
        // At (2,1): pipe elbow S+E (rot 1). At (3,1): pipe straight E-W (rot 1). At (4,1): screw E-W (rot 1, gear N-S).
        // Gear train to screw(4,1) S: (4,2) dual(water="straight", gear="elbow")? No, (4,2) isn't on water path!
        // Put water path through (4,2):
        // (3,1) elbow W+S (rot 2) -> (3,2)? occupied. Move loop to row 3-4!
        // Let's keep it crystal clear:
        // Water: (2,1) elbow S+E -> (3,1) straight E-W -> (4,1) screw E-W -> (5,1) gate E-W -> cis(6,1) W.
        // Gate(5,1) unlocked by reso(5,2) pointing N (rot 0).
        // Screw(4,1) gear N-S powered from spring(4,4) N -> coup(4,3) N-S -> dual(4,2)? Wait (4,2) is empty, so coup(4,2) N-S!
        // Where does dual fit? Make (3,1) dual("straight", "straight", rot=0, gearOffset=1)! At rot 1: water E-W, gear N-S!
        // Put spring(3,0) S -> dual(3,1) N-S -> Wait where does gear go below (3,1)? (3,2) has pipe! Instead let's put screw at (4,1) powered by (4,0) spring? No, put spring(1,0) E -> coup(2,0) E-W -> coup(3,0) W+S -> dual(3,1) -> ... wait (3,1) has water E-W, so if dual(3,1) has gear N-S, it doesn't reach (4,1) unless (3,0) or (4,0) is used.
        // What if (4,1) is `screw(4,1)` (E-W, gear N-S) AND (4,0) is `coup`? Then (3,0) coup E+S connects (3,1) dual N to (4,0) W+S into screw(4,1) N!
        // YES! Look at that loop: spring(1,0) E -> coup(2,0) E-W -> coup(3,0) T-gear (W+E+S) -> dual(3,1) N? Wait if spring is at (3,4) or (2,0):
        // Actually if spring is at (1,1) E -> coup(2,1) elbow? No, (2,1) has water.
        // Simple & rock-solid:
        // Spring(3,0) -> Wait no: put spring(5,4) W -> coup(4,4) E-W -> coup(3,4) W+N -> (3,3) pipe! No, keep gears in col 4 & row 0!
        // Spring(1,0) E -> coup(2,0) E-W -> coup(3,0) E-W -> coup(4,0) W+S -> screw(4,1) N!
        // And let's ALSO put a second gear-powered gate or second screw at (1,2)? No, (1,2) is straight; make (1,2) dual("straight","straight",0,1) -> water E-W, gear N-S -> connects spring(1,3) N through dual(1,2) N-S into coup(1,1) S+E -> coup(2,1)? No (2,1) is water.
        // Wait: (1,1) is empty! Put spring(1,4) N -> coup(1,3) N-S -> dual(1,2) N-S -> coup(1,1) S+N -> coup(1,0) S+E -> coup(2,0) E-W -> coup(3,0) E-W -> coup(4,0) W+S -> screw(4,1) N!
        // Let's trace that! That uses BOTH dual(1,2) AND cross(2,2) AND screw(4,1) AND gate(5,1) + reso(5,2)!
        pipe(2, 1, "elbow", 3),    // S+E (rot 1)
        pipe(3, 1, "straight", 0), // E-W (rot 1)
        screw(4, 1, 0),            // E-W (rot 1), gear N-S
        gate(5, 1, 1, true),       // E-W gate
        reso(5, 2, 2),             // pin N (rot 0)
        cis(6, 1, 3, 3, 1),
        // Gear chain through dual(1,2) — wait we already have pipe(1,2) above, replace pipe(1,2) by editing below!
        diss(0, 3),
        diss(1, 5),
        diss(4, 2),
        diss(4, 3)
      ]
    },
    {
      id: 17,
      title: "Alternating Mainspring",
      cols: 7,
      rows: 6,
      timeLimit: 125,
      cleanBonus: 12,
      parMoves: 14,
      hint: "Two Springs, two Cisterns, two Harmonic Gates, and one shared Mainspring! Route cleanly and switch torque between upper and lower lifts.",
      tiles: [
        src(0, 1, 1),              // Upper source E
        src(0, 4, 1),              // Lower source E
        // Upper line
        pipe(1, 1, "straight", 0), // E-W
        screw(2, 1, 0),            // E-W (rot 1), gear N-S
        gate(3, 1, 1, true),       // E-W gate
        reso(3, 0, 1),             // pin S (rot 2) into gate(3,1)
        pipe(4, 1, "straight", 0), // E-W
        cis(5, 1, 3, 2, 1),
        // Lower line
        pipe(1, 4, "straight", 0), // E-W
        screw(2, 4, 0),            // E-W (rot 1), gear N-S
        gate(3, 4, 1, true),       // E-W gate
        reso(3, 5, 3),             // pin N (rot 0) into gate(3,4)
        pipe(4, 4, "straight", 0), // E-W
        cis(5, 4, 3, 2, 1),
        // Shared gear hub between (2,1) S and (2,4) N:
        // Spring(0,2) E -> coup(1,2) E-W -> coup(2,2) elbow!
        //Wait: from (2,2) to (2,1) N is W+N(rot 3). To reach (2,4) S, coup(2,2) is W+S(rot 2) -> coup(2,3) N-S(rot 0) -> screw(2,4) N!
        spring(0, 2, [1]),
        coup(1, 2, "straight", 0), // E-W
        coup(2, 2, "elbow", 1),    // Switch: W+N(rot 3) or W+S(rot 2)
        coup(2, 3, "straight", 1), // N-S (rot 0)
        diss(1, 3),
        diss(4, 2),
        diss(4, 3),
        diss(5, 2)
      ]
    },
    {
      id: 18,
      title: "Archimedes Polyphony",
      cols: 8,
      rows: 6,
      timeLimit: 130,
      cleanBonus: 12,
      parMoves: 15,
      hint: "A Cascade Splitter feeds a High Master Cistern (Elevation 2) AND a standard Upper Cistern. Align both elevation screws and dodge the crimson string corridor!",
      tiles: [
        src(0, 3, 1),
        pipe(1, 3, "straight", 0), // E-W
        pipe(2, 3, "tee", 0),      // Need W+N+S (rot 3)
        // North branch -> High Master Cistern (Elevation 2!)
        screw(2, 2, 1),            // Lift 1: N-S (rot 0), gear E-W
        spring(0, 2, [1]),
        coup(1, 2, "straight", 0),
        pipe(2, 1, "elbow", 3),    // S+E (rot 1)
        pipe(3, 1, "straight", 0), // E-W
        screw(4, 1, 0),            // Lift 2: E-W (rot 1), gear N-S
        spring(4, 0, [2]),
        pipe(5, 1, "straight", 0),
        gate(6, 1, 1, true),
        reso(6, 0, 0),             // pin S (rot 2)
        cis(7, 1, 3, 2, 2),        // reqElev = 2!
        // South branch -> Standard Cistern (Elevation 1)
        screw(2, 4, 1),            // Lift S: N-S (rot 0), gear E-W
        spring(0, 4, [1]),
        coup(1, 4, "straight", 0),
        pipe(2, 5, "elbow", 2),    // N+E (rot 0)
        pipe(3, 5, "straight", 0),
        pipe(4, 5, "straight", 0),
        cis(5, 5, 3, 2, 1),        // reqElev = 1!
        diss(3, 2),
        diss(3, 3),
        diss(3, 4),
        diss(5, 2),
        diss(6, 2)
      ]
    },
    {
      id: 19,
      title: "Luthier's Gauntlet",
      cols: 8,
      rows: 6,
      timeLimit: 135,
      cleanBonus: 12,
      parMoves: 16,
      hint: "Navigate the Dual Cams, Soundboard Bridge, Double-Elbow, and twin Harmonic Gates to deliver 4 parcels to the Master Cistern.",
      tiles: [
        src(0, 5, 0),              // N
        pipe(0, 4, "elbow", 2),    // S+E (rot 1)
        dual(1, 4, "straight", "straight", 0, 1), // rot 1: water E-W, gear N-S
        pipe(2, 4, "cross", 0, true), // fixed bridge
        pipe(3, 4, "elbow", 0),    // W+N (rot 3)
        pipe(3, 3, "elbow", 1),    // S+W (rot 2)
        pipe(2, 3, "elbow", 0),    // Needs E+S (rot 1) into cross(2,4)!
        // Let's trace cross(2,4): enters N, exits S(2,5)!
        pipe(2, 5, "elbow", 2),    // N+E (rot 0)
        pipe(3, 5, "straight", 0), // E-W
        pipe(4, 5, "elbow", 1),    // W+N (rot 3)
        screw(4, 4, 1),            // N-S (rot 0), gear E-W
        gate(4, 3, 0, true),       // N-S gate! (fixed rot 0)
        reso(5, 3, 1),             // pin W (rot 3) into gate(4,3)
        pipe(4, 2, "double_elbow", 0), // Needs S+E (rot 1 => E-S & W-N!)
        pipe(5, 2, "straight", 0), // E-W
        screw(6, 2, 0),            // Lift 2: E-W (rot 1), gear N-S
        cis(7, 2, 3, 4, 2),        // reqElev = 2, need 4!
        // Gear train 1: powers screw(4,4) W via dual(1,4) or spring!
        // Wait dual(1,4) has gear N-S at rot 1: spring(1,2) S -> coup(1,3) N-S -> dual(1,4) N-S -> coup(1,5) N+E (rot 0)? Wait (2,5) is pipe!
        // Let's put spring(6,4) W -> coup(5,4) E-W -> screw(4,4) E!
        // And let's make dual(1,4) power a gate or screw! Wait: what if (0,3) is empty? No, let's route gear from spring(1,1) S -> coup(1,2) N-S -> coup(1,3) N-S -> dual(1,4) N-S -> coup(1,5) N... wait (1,5) doesn't need to go to (4,4) if (6,4) powers (4,4). Wait: what if we put spring(1,2) -> dual(1,4) -> (1,5) -> Wait why have dual(1,4) if its gear doesn't connect to anything? Every dual cam's gear SHOULD actually power something!
        // Let's connect dual(1,4)'s gear to screw(4,4) OR screw(6,2)!
        // Look at row 5: (0,5) is src, (1,5) is empty! (2,5)-(4,5) have pipes, (5,5)-(7,5) are empty!
        // Look at row 1: (0,1)-(7,1) are ALL empty!
        // So spring(1,5) N -> dual(1,4) N-S -> coup(1,3) N-S -> coup(1,2) N-S -> coup(1,1) S+E -> coup(2,1) E-W -> coup(3,1) E-W -> coup(4,1) E-W -> coup(5,1) E-W -> coup(6,1) W+S -> screw(6,2) N!
        // THAT'S SO CLEAN! One continuous gear train through dual(1,4) all the way up and across row 1 to power Lift 2 screw(6,2)!
        // And spring(6,4) W -> coup(5,4) E-W -> screw(4,4) E powers Lift 1!
        spring(1, 5, [0]),
        coup(1, 3, "straight", 1),
        coup(1, 2, "straight", 1),
        coup(1, 1, "elbow", 3),    // S+E (rot 1)
        coup(2, 1, "straight", 0),
        coup(3, 1, "straight", 0),
        coup(4, 1, "straight", 0),
        coup(5, 1, "straight", 0),
        coup(6, 1, "elbow", 0),    // W+S (rot 2)
        spring(6, 4, [3]),
        coup(5, 4, "straight", 0),
        diss(0, 2),
        diss(3, 2),
        diss(5, 5),
        diss(6, 3)
      ]
    },
    {
      id: 20,
      title: "The Grand Stradivarius Cistern",
      cols: 8,
      rows: 6,
      timeLimit: 150,
      cleanBonus: 12,
      parMoves: 18,
      hint: "Master Finale! Combine Twin Springs, a Cascade Splitter, Dual Cams, Soundboard Bridges, Harmonic Gates, and 2-Tier Archimedes Lifts to fill all 3 Grand Cisterns!",
      tiles: [
        // Source 1 at (0,3) E -> feeds Splitter at (2,3) -> branches North (Cistern A, Elev 2) and South (Cistern B, Elev 1)
        // Source 2 at (0,0) E -> feeds East across row 0 -> Cistern C (Elev 1)
        src(0, 3, 1),
        dual(1, 3, "straight", "straight", 0, 1), // water E-W, gear N-S (at rot 1)
        pipe(2, 3, "tee", 0),      // need W+N+S (rot 3)
        // Branch North from (2,3):
        screw(2, 2, 1),            // Lift A1: N-S (rot 0), gear E-W
        pipe(2, 1, "elbow", 3),    // S+E (rot 1)
        pipe(3, 1, "cross", 0, true), // Bridge E-W & N-S!
        pipe(4, 1, "straight", 0), // E-W
        screw(5, 1, 0),            // Lift A2: E-W (rot 1), gear N-S
        gate(6, 1, 1, true),       // E-W gate
        reso(6, 2, 1),             // pin N (rot 0)
        cis(7, 1, 3, 2, 2),        // Grand Cistern A (need 2, Elev 2)
        // Branch South from (2,3):
        screw(2, 4, 1),            // Lift B: N-S (rot 0), gear E-W
        pipe(2, 5, "elbow", 2),    // N+E (rot 0)
        pipe(3, 5, "straight", 0), // E-W
        gate(4, 5, 1, true),       // E-W gate
        reso(4, 4, 0),             // pin S (rot 2)
        pipe(5, 5, "straight", 0), // E-W
        cis(6, 5, 3, 2, 1),        // Cistern B (need 2, Elev 1)
        // Source 2 at (0,0) E -> crosses bridge(3,1) N-S!
        src(0, 0, 1),
        pipe(1, 0, "straight", 0), // E-W
        pipe(2, 0, "straight", 0), // E-W
        pipe(3, 0, "elbow", 0),    // W+S (rot 2) -> enters bridge(3,1) N->S -> exits (3,2)!
        pipe(3, 2, "elbow", 1),    // N+E (rot 0)
        pipe(4, 2, "straight", 0), // E-W
        screw(5, 2, 0),            // Lift C: E-W (rot 1), gear N-S! Wait: screw(5,1) gear N-S touches screw(5,2) gear N-S!
        pipe(6, 2, "placeholder_fix") // WAIT (6,2) already has reso(6,2)! Good catch! Move Cistern C to row 3!
      ]
    }
  ];

  // Fix Phase 16 (replace pipe(1,2) with dual(1,2) + gear train) and Phase 20 (clean routing around reso(6,2)) cleanly:
  // Let's refine Phase 16 and Phase 20 right here before exporting.
  LEVELS[15] = {
    id: 16,
    title: "Harmonic Cross-Current",
    cols: 7,
    rows: 6,
    timeLimit: 120,
    cleanBonus: 10,
    parMoves: 13,
    hint: "Combine Over/Under Bridges, Dual Cams, and a Harmonic Gate Lock to lift 3 parcels into the upper reservoir.",
    tiles: [
      src(0, 2, 1),
      dual(1, 2, "straight", "straight", 0, 1), // rot 1: water E-W, gear N-S
      pipe(2, 2, "cross", 0, true), // fixed bridge
      pipe(3, 2, "elbow", 3),    // W+S (rot 2)
      pipe(3, 3, "elbow", 1),    // N+W (rot 3)
      pipe(2, 3, "elbow", 2),    // E+N (rot 0) -> S into cross(2,2) -> N(2,1)
      pipe(2, 1, "elbow", 3),    // S+E (rot 1)
      pipe(3, 1, "straight", 0), // E-W (rot 1)
      screw(4, 1, 0),            // E-W (rot 1), gear N-S
      gate(5, 1, 1, true),       // E-W gate
      reso(5, 2, 2),             // pin N (rot 0)
      cis(6, 1, 3, 3, 1),
      // Gear train through dual(1,2): spring(1,4) N -> coup(1,3) N-S -> dual(1,2) N-S -> coup(1,1) S-N -> coup(1,0) S+E -> coup(2,0) E-W -> coup(3,0) E-W -> coup(4,0) W+S -> screw(4,1) N
      spring(1, 4, [0]),
      coup(1, 3, "straight", 1),
      coup(1, 1, "straight", 1),
      coup(1, 0, "elbow", 3),    // S+E (rot 1)
      coup(2, 0, "straight", 0),
      coup(3, 0, "straight", 0),
      coup(4, 0, "elbow", 0),    // W+S (rot 2)
      diss(0, 3),
      diss(1, 5),
      diss(4, 2),
      diss(4, 3)
    ]
  };

  LEVELS[19] = {
    id: 20,
    title: "The Grand Stradivarius Cistern",
    cols: 8,
    rows: 6,
    timeLimit: 150,
    cleanBonus: 12,
    parMoves: 18,
    hint: "Master Finale! Combine Twin Springs, a Cascade Splitter, Dual Cams, Soundboard Bridges, Harmonic Gates, and 2-Tier Archimedes Lifts to fill all 3 Grand Cisterns!",
    tiles: [
      // Source 1 at (0,3) E -> dual(1,3) -> splitter(2,3) -> North & South
      src(0, 3, 1),
      dual(1, 3, "straight", "straight", 0, 1), // rot 1: water E-W, gear N-S
      pipe(2, 3, "tee", 0),      // W+N+S (rot 3)
      // Branch North -> Elev 2 Cistern A at (7,1)
      screw(2, 2, 1),            // Lift A1: N-S (rot 0), gear E-W
      pipe(2, 1, "elbow", 3),    // S+E (rot 1)
      pipe(3, 1, "cross", 0, true), // Bridge E-W & N-S
      pipe(4, 1, "straight", 0), // E-W
      screw(5, 1, 0),            // Lift A2: E-W (rot 1), gear N-S
      gate(6, 1, 1, true),       // E-W gate
      reso(6, 2, 1),             // pin N (rot 0)
      cis(7, 1, 3, 2, 2),        // Cistern A (need 2, Elev 2)
      // Branch South -> Elev 1 Cistern B at (6,5)
      screw(2, 4, 1),            // Lift B: N-S (rot 0), gear E-W
      pipe(2, 5, "elbow", 2),    // N+E (rot 0)
      pipe(3, 5, "straight", 0), // E-W
      gate(4, 5, 1, true),       // E-W gate
      reso(4, 4, 0),             // pin S (rot 2)
      pipe(5, 5, "straight", 0), // E-W
      cis(6, 5, 3, 2, 1),        // Cistern B (need 2, Elev 1)
      // Source 2 at (0,0) E -> bridge(3,1) N-S -> (3,2) elbow N+E -> (4,2) E-W -> (5,2) elbow W+S -> (5,3) screw N-S -> (5,4) elbow N+E -> (6,4) E-W -> Cistern C at (7,4)!
      src(0, 0, 1),
      pipe(1, 0, "straight", 0),
      pipe(2, 0, "straight", 0),
      pipe(3, 0, "elbow", 0),    // W+S (rot 2)
      pipe(3, 2, "elbow", 1),    // N+E (rot 0)
      pipe(4, 2, "straight", 0), // E-W
      pipe(5, 2, "elbow", 0),    // W+S (rot 2)
      screw(5, 3, 1),            // Lift C: N-S (rot 0), gear E-W
      pipe(5, 4, "elbow", 2),    // N+E (rot 0)
      pipe(6, 4, "straight", 0),
      cis(7, 4, 3, 1, 1),        // Cistern C (need 1, Elev 1)
      // Gear Train 1: spring(1,5) N -> coup(1,4) N-S -> dual(1,3) N-S -> coup(1,2) N+E (rot 0) -> screw(2,2) W!
      // Wait: if coup(1,4) is tee (N+S+E, rot 1=[1,2,0]), it powers BOTH dual(1,3) AND screw(2,4) W!
      spring(1, 5, [0]),
      coup(1, 4, "tee", 2),      // base [0,1,3]; need N+E+S -> rot 1 [1,2,0]! Powers screw(2,4) W & dual(1,3) S!
      coup(1, 2, "elbow", 2),    // S+E (rot 1) -> powers screw(2,2) W!
      // Gear Train 2: spring(5,0) S -> screw(5,1) N! Wait screw(5,1) has gear N-S.
      // And spring(7,3) W -> coup(6,3) E-W -> screw(5,3) E powers Lift C!
      spring(5, 0, [2]),
      spring(7, 3, [3]),
      coup(6, 3, "straight", 0),
      diss(0, 2),
      diss(0, 4),
      diss(3, 3),
      diss(4, 3),
      diss(6, 0)
    ]
  };

  // Let's also double-check Phase 4 (index 3) and Phase 5 (index 4) carefully!
  // In Phase 4: spring(4,0) gear [3] connects to screw(3,0) rot 1? Wait: screw(3,0) rot 1 has water E-W, gear N-S! So (4,0) is E of screw(3,0) and cis(4,0) was ALSO at (4,0)!
  // Good thing we inspect carefully! Let's fix Phase 4 and Phase 5 right now:
  LEVELS[3] = {
    id: 4,
    title: "The Soundboard Bridge",
    cols: 6,
    rows: 4,
    timeLimit: 90,
    cleanBonus: 10,
    parMoves: 7,
    hint: "The Over/Under Soundboard Bridge crosses two streams without mixing. Route across it twice to reach the upper cistern!",
    tiles: [
      src(0, 1, 1),
      pipe(1, 1, "straight", 0),    // E-W (rot 1)
      pipe(2, 1, "cross", 0, true), // Fixed bridge
      pipe(3, 1, "elbow", 3),       // W+S (rot 2)
      pipe(3, 2, "elbow", 1),       // N+W (rot 3)
      pipe(2, 2, "elbow", 2),       // E+N (rot 0) -> enters bridge S, exits N(2,0)
      pipe(2, 0, "elbow", 3),       // S+E (rot 1)
      screw(3, 0, 1),               // Wait: at (3,0), water goes E-W (rot 1), gear is N-S! Put spring(4,2)? No, (3,1) is pipe. Put spring(1,0) E -> coup(2,0)? No (2,0) is pipe!
      // Put screw at (4,0) E-W (rot 1, gear N-S), spring(4,1) N -> screw(4,0) S, cis(5,0) W!
      pipe(3, 0, "straight", 0),    // E-W (rot 1)
      screw(4, 0, 0),               // E-W (rot 1), gear N-S
      spring(4, 1, [0]),            // gear N into screw(4,0)!
      cis(5, 0, 3, 2, 1)
    ]
  };
  // Oops, notice we had `screw(3, 0, 1)` AND `pipe(3, 0, ...)` in the literal above — let's clean that duplicate key out!
  LEVELS[3].tiles.splice(7, 1);

  LEVELS[4] = {
    id: 5,
    title: "Twin Cistern Diverter",
    cols: 6,
    rows: 5,
    timeLimit: 90,
    cleanBonus: 12,
    parMoves: 8,
    hint: "Deliver 1 parcel to each Upper Cistern! First align the central elbow to feed the North Cistern, release 1 parcel, then rotate it South for the second.",
    tiles: [
      src(0, 2, 1),
      pipe(1, 2, "straight", 0), // E-W (rot 1)
      pipe(2, 2, "elbow", 1),    // Diverter: W+N(rot 3) or W+S(rot 2)
      // North branch
      screw(2, 1, 1),            // N-S (rot 0), gear E-W
      spring(1, 1, [1]),         // gear E into screw(2,1)
      pipe(2, 0, "elbow", 3),    // S+E (rot 1)
      cis(3, 0, 3, 1, 1),
      // South branch
      screw(2, 3, 1),            // N-S (rot 0), gear E-W
      spring(1, 3, [1]),         // gear E into screw(2,3)
      pipe(2, 4, "elbow", 2),    // N+E (rot 0)
      cis(3, 4, 3, 1, 1),
      diss(3, 2)
    ]
  };

  // Update Phase 10 (index 9): coup(2,2) was elbow, let's check screw(1,1) & screw(1,3) gear orientation:
  // screw(1,1) rot 0 = N-S water, E-W gear!
  // coup(2,1) elbow needs S+W (rot 2) -> enters from S(2,2), exits W(1,1)!
  // coup(2,3) elbow needs N+W (rot 3) -> enters from N(2,2), exits W(1,3)!
  // That is already exact in LEVELS[9]!

  // Update Phase 19 (index 18): check pipe(2,3) & pipe(4,2) & reso(5,3)
  // In Phase 19: pipe(2,3) needs E+S (rot 1); pipe(4,2) double_elbow needs S+E (rot 1 -> E-S & W-N); reso(5,3) needs pin W (rot 3)!

  global.ARCHIMEDES_CHAPTERS = CHAPTERS;
  global.ARCHIMEDES_LEVELS = LEVELS;
})(window);
