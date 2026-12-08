// Dragonbound 3.0 planning data. Stable new IDs; legacy saves are not migrated by this preview.
export const worlds = [
  {
    "id": "chronosia",
    "name": "Chronosia",
    "math": "Time & measurement",
    "color": "#9a7236",
    "style": "Ivory sandstone, brass, gold, astronomical motifs",
    "icon": "🕰️",
    "levels": [
      {
        "id": "clockwork-village",
        "name": "Clockwork Village",
        "focus": "Telling time",
        "skills": [
          "Analogue hands",
          "5-minute and 1-minute readings",
          "digital and 24-hour time"
        ],
        "puzzles": "Read a shop clock → set a bell → match departures",
        "journey": "Village square → clockmaker → bell tower",
        "enemies": "Clockwork sparrow; brass sentinel",
        "objects": "Clock gate; rotating dial",
        "reuse": "tower (math only)",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "celestial-observatory",
        "name": "Celestial Observatory",
        "focus": "Calendars & elapsed time",
        "skills": [
          "Calendar dates",
          "days and weeks",
          "elapsed time",
          "midnight",
          "schedules"
        ],
        "puzzles": "Align a calendar wheel → plan a night watch",
        "journey": "Terrace → planetarium → celestial dome",
        "enemies": "Orrery wisp; lunar sentinel",
        "objects": "Calendar wheel; moving orrery",
        "reuse": "observatory (math only)",
        "art": "",
        "order": 2,
        "requires": [
          "clockwork-village"
        ]
      },
      {
        "id": "artificer-workshop",
        "name": "Artificer's Workshop",
        "focus": "Units & measurement",
        "skills": [
          "Length",
          "mass",
          "capacity",
          "temperature",
          "scales",
          "estimation",
          "metric conversion"
        ],
        "puzzles": "Read a gauge → weigh cargo → calibrate a lift",
        "journey": "Workshop → instrument gallery → calibration hall",
        "enemies": "Gear sprite; automaton",
        "objects": "Balance; ruler; gauges",
        "reuse": "foundry (measurement only)",
        "art": "",
        "order": 3,
        "requires": [
          "celestial-observatory"
        ]
      },
      {
        "id": "palace-of-time",
        "name": "Palace of Time",
        "focus": "Rates & scheduling",
        "skills": [
          "Rates",
          "unit rates",
          "travel duration",
          "batches",
          "optimisation",
          "multistep scheduling"
        ],
        "puzzles": "Power a lift → compare routes → rescue before a deadline",
        "journey": "Palace courtyard → mechanical bridge → great hall",
        "enemies": "Hourglass knight; time wraith",
        "objects": "Lift; generator; route board",
        "reuse": "skybridge, palace (time/rates only)",
        "art": "",
        "order": 4,
        "requires": [
          "artificer-workshop"
        ]
      }
    ],
    "guardian": {
      "id": "chronosia-guardian",
      "name": "Eternal Timekeeper",
      "mechanic": "Interrupt time reversal",
      "requires": [
        "clockwork-village",
        "celestial-observatory",
        "artificer-workshop",
        "palace-of-time"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "emberfall",
    "name": "Emberfall",
    "math": "Number & patterns",
    "color": "#ae5335",
    "style": "Basalt, copper, warm amber, lava-lit machinery",
    "icon": "🌋",
    "levels": [
      {
        "id": "ashen-village",
        "name": "Ashen Village",
        "focus": "Place value & number sense",
        "skills": [
          "Place value",
          "ordering",
          "rounding whole numbers",
          "estimation",
          "negative numbers"
        ],
        "puzzles": "Sort ore → balance a number gate",
        "journey": "Village → market → ash bridge",
        "enemies": "Cinder sprite; ember beetle",
        "objects": "Place-value gate; ore scales",
        "reuse": "New",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "cinder-mines",
        "name": "Cinder Mines",
        "focus": "Arithmetic operations",
        "skills": [
          "Addition",
          "subtraction",
          "multiplication",
          "division",
          "remainders",
          "mental strategies"
        ],
        "puzzles": "Load mine carts → divide supplies → repair a lift",
        "journey": "Mine entrance → tunnels → ore chamber",
        "enemies": "Slag mite; mining construct",
        "objects": "Mine carts; supply hoppers",
        "reuse": "New",
        "art": "",
        "order": 2,
        "requires": [
          "ashen-village"
        ]
      },
      {
        "id": "brass-foundry",
        "name": "Brass Foundry",
        "focus": "Factors, multiples & sequences",
        "skills": [
          "Factors",
          "multiples",
          "primes",
          "divisibility",
          "number sequences",
          "rules"
        ],
        "puzzles": "Synchronise gears → find batch sizes → pattern lock",
        "journey": "Furnace hall → casting floor → forge core",
        "enemies": "Rivet drone; forge automaton",
        "objects": "Furnace valve; conveyor; casting press",
        "reuse": "foundry art and mechanisms; new maths",
        "art": "foundry-hall-1.webp",
        "order": 3,
        "requires": [
          "cinder-mines"
        ]
      },
      {
        "id": "obsidian-fortress",
        "name": "Obsidian Fortress",
        "focus": "Complex numerical reasoning",
        "skills": [
          "Order of operations",
          "powers",
          "integer operations",
          "estimation",
          "multistep number puzzles"
        ],
        "puzzles": "Allocate fuel → decode a number seal",
        "journey": "Ramparts → molten moat → throne hall",
        "enemies": "Obsidian knight; magma drake",
        "objects": "Fuel valves; number seal",
        "reuse": "New",
        "art": "",
        "order": 4,
        "requires": [
          "brass-foundry"
        ]
      }
    ],
    "guardian": {
      "id": "emberfall-guardian",
      "name": "Molten Colossus",
      "mechanic": "Heat and cooling cycles",
      "requires": [
        "ashen-village",
        "cinder-mines",
        "brass-foundry",
        "obsidian-fortress"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "frostveil",
    "name": "Frostveil",
    "math": "Fractions, decimals & percentages",
    "color": "#527f9f",
    "style": "Snow, silver, ice-blue crystal, frozen masonry",
    "icon": "❄️",
    "levels": [
      {
        "id": "snowfall-village",
        "name": "Snowfall Village",
        "focus": "Fraction fundamentals",
        "skills": [
          "Equal parts",
          "numerator and denominator",
          "unit fractions",
          "fractions of quantities"
        ],
        "puzzles": "Divide provisions → repair a fractured ice bridge",
        "journey": "Village → frozen market → river crossing",
        "enemies": "Snow sprite; frost hare",
        "objects": "Fraction tiles; supply baskets",
        "reuse": "grotto, orchard (foundations)",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "glacier-caverns",
        "name": "Glacier Caverns",
        "focus": "Equivalence & comparison",
        "skills": [
          "Equivalent fractions",
          "simplify",
          "compare",
          "benchmarks",
          "number lines",
          "recover the whole"
        ],
        "puzzles": "Align crystal segments → cross marked floes",
        "journey": "Glacier mouth → prism grotto → ice lake",
        "enemies": "Glass moth; moonfin ray",
        "objects": "Prisms; number-line platforms",
        "reuse": "grotto, lake, orchard (selected skills)",
        "art": "",
        "order": 2,
        "requires": [
          "snowfall-village"
        ]
      },
      {
        "id": "frozen-clock-tower",
        "name": "Frozen Clock Tower",
        "focus": "Decimals & rounding",
        "skills": [
          "Decimal place value",
          "compare",
          "number lines",
          "rounding",
          "fraction-decimal conversion"
        ],
        "puzzles": "Set decimal dial → align fractional gear teeth",
        "journey": "Frozen entrance → clock machinery → upper bell chamber",
        "enemies": "Existing tower enemies",
        "objects": "Existing tower atlas; repurpose clocks as scales and dials",
        "reuse": "tower art only; decimal rounding skill",
        "art": "tower-hall-1.webp",
        "order": 3,
        "requires": [
          "glacier-caverns"
        ]
      },
      {
        "id": "winter-citadel",
        "name": "Winter Citadel",
        "focus": "Fraction operations & percentages",
        "skills": [
          "Mixed numbers",
          "add/subtract",
          "multiply/divide fractions",
          "percentages",
          "changing reference whole"
        ],
        "puzzles": "Allocate crystal energy → calculate shield shares",
        "journey": "Snow ramparts → mirror caverns → winter hall",
        "enemies": "Rime owl; eclipse wyrm",
        "objects": "Fraction reservoirs; prism vials",
        "reuse": "glacier, mirror, crown (selected skills)",
        "art": "",
        "order": 4,
        "requires": [
          "frozen-clock-tower"
        ]
      }
    ],
    "guardian": {
      "id": "frostveil-guardian",
      "name": "Frost Titan",
      "mechanic": "Break armour; time strikes at exposed crystal",
      "requires": [
        "snowfall-village",
        "glacier-caverns",
        "frozen-clock-tower",
        "winter-citadel"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "elderwood",
    "name": "Elderwood",
    "math": "Geometry & spatial reasoning",
    "color": "#557a53",
    "style": "Moss green, warm wood, ancient roots and temples",
    "icon": "🌳",
    "levels": [
      {
        "id": "willow-village",
        "name": "Willow Village",
        "focus": "Shapes & properties",
        "skills": [
          "2D and 3D shapes",
          "sides",
          "vertices",
          "faces",
          "nets",
          "classification"
        ],
        "puzzles": "Assemble a roof → identify a shape key",
        "journey": "Village → craft hall → woodland gate",
        "enemies": "Acorn sprite; bark guardian",
        "objects": "Shape sockets; nets",
        "reuse": "New",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "whispering-woods",
        "name": "Whispering Woods",
        "focus": "Angles & symmetry",
        "skills": [
          "Turns",
          "angle types",
          "angle measurement",
          "reflection",
          "rotational symmetry"
        ],
        "puzzles": "Rotate roots → reflect a leaf sigil",
        "journey": "Forest trail → root bridge → sacred grove",
        "enemies": "Leaf wisp; thorn stag",
        "objects": "Rotating platforms; mirror leaves",
        "reuse": "New",
        "art": "",
        "order": 2,
        "requires": [
          "willow-village"
        ]
      },
      {
        "id": "overgrown-temple",
        "name": "Overgrown Temple",
        "focus": "Coordinates & transformations",
        "skills": [
          "Grid references",
          "coordinates",
          "translations",
          "reflections",
          "rotations"
        ],
        "puzzles": "Follow a grid map → move a temple seal",
        "journey": "Temple garden → mosaic chamber → shrine",
        "enemies": "Moss sentinel; vine golem",
        "objects": "Grid floor; mosaic tiles",
        "reuse": "New",
        "art": "",
        "order": 3,
        "requires": [
          "whispering-woods"
        ]
      },
      {
        "id": "emerald-canopy",
        "name": "Emerald Canopy",
        "focus": "Advanced spatial reasoning",
        "skills": [
          "Perspective",
          "views",
          "nets",
          "angle reasoning",
          "congruence",
          "scale drawings"
        ],
        "puzzles": "Reconstruct a canopy bridge from views",
        "journey": "Tree platforms → hanging bridges → canopy shrine",
        "enemies": "Canopy serpent; ancient treant",
        "objects": "3D blocks; rotating bridge",
        "reuse": "New",
        "art": "",
        "order": 4,
        "requires": [
          "overgrown-temple"
        ]
      }
    ],
    "guardian": {
      "id": "elderwood-guardian",
      "name": "Ancient Worldroot",
      "mechanic": "Interrupt regeneration and summoned creatures",
      "requires": [
        "willow-village",
        "whispering-woods",
        "overgrown-temple",
        "emerald-canopy"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "crystaldeep",
    "name": "Crystaldeep",
    "math": "Perimeter, area & volume",
    "color": "#8667a2",
    "style": "Amethyst, turquoise, geometric stone and crystal",
    "icon": "💎",
    "levels": [
      {
        "id": "gemstone-outpost",
        "name": "Gemstone Outpost",
        "focus": "Perimeter",
        "skills": [
          "Measure and calculate perimeter",
          "missing sides",
          "irregular outlines"
        ],
        "puzzles": "Fence a crystal plot → trace a boundary",
        "journey": "Outpost → gem fields → gate",
        "enemies": "Quartz mite; crystal crab",
        "objects": "Boundary tiles; ruler",
        "reuse": "citadel (perimeter only)",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "quartz-labyrinth",
        "name": "Quartz Labyrinth",
        "focus": "Area",
        "skills": [
          "Square units",
          "grid counting",
          "rectangles",
          "triangles",
          "composite area"
        ],
        "puzzles": "Tile a floor → power a crystal panel",
        "journey": "Labyrinth entry → mosaic tunnels → quartz chamber",
        "enemies": "Quartz crawler; prism golem",
        "objects": "Area grids; crystal plates",
        "reuse": "citadel (area only)",
        "art": "",
        "order": 2,
        "requires": [
          "gemstone-outpost"
        ]
      },
      {
        "id": "sapphire-vault",
        "name": "Sapphire Vault",
        "focus": "Volume & capacity",
        "skills": [
          "Unit cubes",
          "rectangular prisms",
          "volume",
          "capacity relationships",
          "unit conversion"
        ],
        "puzzles": "Fill reservoirs → pack crystal blocks",
        "journey": "Vault stairs → reservoir → storage chamber",
        "enemies": "Sapphire guardian; gem serpent",
        "objects": "Volume blocks; tanks",
        "reuse": "citadel (volume only)",
        "art": "",
        "order": 3,
        "requires": [
          "quartz-labyrinth"
        ]
      },
      {
        "id": "prismatic-palace",
        "name": "Prismatic Palace",
        "focus": "Composite measurement & optimisation",
        "skills": [
          "Composite shapes",
          "missing dimensions",
          "surface area extension",
          "optimisation",
          "multistep applications"
        ],
        "puzzles": "Design the smallest enclosure → optimise a vault",
        "journey": "Palace entrance → geometric hall → prism chamber",
        "enemies": "Prismatic knight; crystal hydra spawn",
        "objects": "Modular enclosures; shape panels",
        "reuse": "citadel (mixed), palace (geometry only)",
        "art": "",
        "order": 4,
        "requires": [
          "sapphire-vault"
        ]
      }
    ],
    "guardian": {
      "id": "crystaldeep-guardian",
      "name": "Prismatic Hydra",
      "mechanic": "Rotating resistances and multiple heads",
      "requires": [
        "gemstone-outpost",
        "quartz-labyrinth",
        "sapphire-vault",
        "prismatic-palace"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "stormreach",
    "name": "Stormreach",
    "math": "Chance & data",
    "color": "#377d86",
    "style": "Teal ocean, sea stone, coastal ruins, storm-lit skies",
    "icon": "🌊",
    "levels": [
      {
        "id": "windward-harbour",
        "name": "Windward Harbour",
        "focus": "Collecting & interpreting data",
        "skills": [
          "Categories",
          "tally tables",
          "frequency",
          "pictographs",
          "reading tables"
        ],
        "puzzles": "Count cargo → organise a harbour log",
        "journey": "Docks → market → lighthouse",
        "enemies": "Sea sprite; gull familiar",
        "objects": "Cargo tally board; pictographs",
        "reuse": "New",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "tide-observatory",
        "name": "Tide Observatory",
        "focus": "Graphs & statistics",
        "skills": [
          "Bar and line graphs",
          "scales",
          "mean",
          "median",
          "mode",
          "range",
          "misleading axes"
        ],
        "puzzles": "Read tide graphs → compare readings → calibrate sensors",
        "journey": "Underwater entrance → lunar gallery → observation dome",
        "enemies": "Existing tide enemies",
        "objects": "Existing tide atlas; graph panels",
        "reuse": "observatory art only; new maths",
        "art": "tide-hall-1.webp",
        "order": 2,
        "requires": [
          "windward-harbour"
        ]
      },
      {
        "id": "sunken-citadel",
        "name": "Sunken Citadel",
        "focus": "Probability",
        "skills": [
          "Chance language",
          "sample spaces",
          "equally likely outcomes",
          "fractions of outcomes",
          "experiments"
        ],
        "puzzles": "Predict a current → select a probability gate",
        "journey": "Coral ruins → flooded ramparts → citadel",
        "enemies": "Coral sentinel; reef serpent",
        "objects": "Spinners; outcome tokens",
        "reuse": "citadel art concept; new maths",
        "art": "",
        "order": 3,
        "requires": [
          "tide-observatory"
        ]
      },
      {
        "id": "tempest-spire",
        "name": "Tempest Spire",
        "focus": "Chance & data reasoning",
        "skills": [
          "Experimental vs theoretical probability",
          "compound events extension",
          "data-based decisions"
        ],
        "puzzles": "Compare storm forecasts → select safest route",
        "journey": "Cliff path → storm bridge → lightning tower",
        "enemies": "Storm ray; thunder drake",
        "objects": "Weather charts; chance gates",
        "reuse": "New",
        "art": "",
        "order": 4,
        "requires": [
          "sunken-citadel"
        ]
      }
    ],
    "guardian": {
      "id": "stormreach-guardian",
      "name": "Abyssal Leviathan",
      "mechanic": "Submergence and lightning storms",
      "requires": [
        "windward-harbour",
        "tide-observatory",
        "sunken-citadel",
        "tempest-spire"
      ],
      "entryBP": 250
    }
  },
  {
    "id": "voidlands",
    "name": "Voidlands",
    "math": "Algebra & logic",
    "color": "#66568f",
    "style": "Indigo, violet, starlight, floating architecture",
    "icon": "🌌",
    "levels": [
      {
        "id": "astral-crossing",
        "name": "Astral Crossing",
        "focus": "Unknown quantities",
        "skills": [
          "Missing numbers",
          "equality",
          "inverse operations",
          "simple variables"
        ],
        "puzzles": "Balance a star gate → find missing energy",
        "journey": "Floating village → astral bridge → gate",
        "enemies": "Star sprite; astral mote",
        "objects": "Balance scales; unknown runes",
        "reuse": "New",
        "art": "",
        "order": 1,
        "requires": []
      },
      {
        "id": "shattered-dimensions",
        "name": "Shattered Dimensions",
        "focus": "Expressions & equations",
        "skills": [
          "Evaluate and simplify expressions",
          "one- and two-step equations",
          "substitution"
        ],
        "puzzles": "Stabilise portals → solve energy equations",
        "journey": "Fractured islands → portal chamber → dimension lock",
        "enemies": "Void wisp; rift guardian",
        "objects": "Equation balances; rune sockets",
        "reuse": "New",
        "art": "",
        "order": 2,
        "requires": [
          "astral-crossing"
        ]
      },
      {
        "id": "celestial-labyrinth",
        "name": "Celestial Labyrinth",
        "focus": "Functions & relationships",
        "skills": [
          "Input-output rules",
          "tables",
          "coordinates",
          "linear relationships",
          "sequences as functions"
        ],
        "puzzles": "Decode a portal function → map star routes",
        "journey": "Star corridors → function maze → celestial chamber",
        "enemies": "Astral sentinel; mirror creature",
        "objects": "Function machines; coordinate maps",
        "reuse": "New",
        "art": "",
        "order": 3,
        "requires": [
          "shattered-dimensions"
        ]
      },
      {
        "id": "infinity-palace",
        "name": "Infinity Palace",
        "focus": "Advanced algebra & logic",
        "skills": [
          "Multiple constraints",
          "inequalities",
          "systems extension",
          "deductive reasoning",
          "optimisation"
        ],
        "puzzles": "Deduce the rune order → satisfy simultaneous constraints",
        "journey": "Floating palace → infinity stair → final chamber",
        "enemies": "Void knight; cosmic construct",
        "objects": "Logic locks; constraint boards",
        "reuse": "New",
        "art": "",
        "order": 4,
        "requires": [
          "celestial-labyrinth"
        ]
      }
    ],
    "guardian": {
      "id": "voidlands-guardian",
      "name": "Celestial Devourer",
      "mechanic": "Changing elements and distorted timing",
      "requires": [
        "astral-crossing",
        "shattered-dimensions",
        "celestial-labyrinth",
        "infinity-palace"
      ],
      "entryBP": 250
    }
  }
];
export const available = (node, completed) => node.requires.every(id=>completed.includes(id));
export const rules = Object.freeze({foundational:{questions:5,pass:4},intermediate:{questions:3,pass:2},advanced:{questions:1,pass:1}});
