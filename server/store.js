import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';
import { createJeopardySeedSets, createJeopardySet4 } from './jeopardySeed.js';
import { createExtraTriviaCategories } from './triviaExtraSeed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export const GAME_MODES = [
  {
    id: 'pot-money',
    name: 'Guess the Pot Money',
    shortName: 'Pot Money',
    description:
      'Guests or host enter guesses for the secret party pot total! Press Find Closest for a dramatic spotlight animation revealing 1st, 2nd & 3rd closest.',
    icon: 'coins',
    status: 'active',
  },
  {
    id: 'hidden-treasures',
    name: '10 Hidden Treasures',
    shortName: '10 Hidden',
    description:
      'Jeopardy-style live prize board for 10 hidden cards around the venue: (1) Golden ₱500, (3) ₱300, and (6) ₱100. Host ticks off claimed cards live!',
    icon: 'gift',
    status: 'active',
  },
  {
    id: 'buzzer-trivia',
    name: 'Classic Trivia',
    shortName: 'Classic Trivia',
    description:
      'Fastest Finger Buzzer trivia! Includes Question Stage View, Admin Control + Answer Sheet View, and Player Buzzer View.',
    icon: 'zap',
    status: 'active',
  },
  {
    id: 'holiday-jeopardy',
    name: 'Holiday Jeopardy',
    shortName: 'Jeopardy',
    description:
      'Classic Christmas Jeopardy board with ₱50–₱200 + Golden ₱500 jackpot, open-buzzer steals, and 3 reusable Pinoy holiday sets!',
    icon: 'grid',
    status: 'active',
  },
];

function createSeedData() {
  const defaultAdminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
  const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'hostdeck-admin';

  if (!process.env.DEFAULT_ADMIN_PASSWORD) {
    console.warn(
      `[Festive HostDeck] Seeded default admin "${defaultAdminUsername}". Set DEFAULT_ADMIN_PASSWORD in .env or change it in Admin Portal.`
    );
  }

  return {
    admins: [
      {
        id: 'admin-default',
        username: defaultAdminUsername,
        displayName: 'Host Admin',
        passwordHash: hashPassword(defaultAdminPassword),
        createdAt: new Date().toISOString(),
      },
    ],
    categories: [
      {
        id: 'cat-pinoy-pasko',
        name: 'Pinoy Pasko & Noche Buena',
        description: 'Classic Filipino Christmas traditions, food, and holiday trivia!',
        color: '#dc2626',
        compatibleModes: ['buzzer-trivia', 'gimme-5'],
        questions: [
          {
            id: 'q-pp-1',
            prompt:
              'What traditional nine-day series of dawn Masses is attended by Filipinos leading up to Christmas Eve?',
            answer: 'Simbang Gabi (Misa de Gallo)',
            hint: 'Starts on December 16',
            points: 100,
          },
          {
            id: 'q-pp-2',
            prompt:
              'Which purple sticky rice delicacy cooked in bamboo tubes is famously sold outside churches during Simbang Gabi?',
            answer: 'Puto Bumbong',
            hint: 'Topped with butter, muscovado sugar, and grated coconut',
            points: 100,
          },
          {
            id: 'q-pp-3',
            prompt:
              'What iconic star-shaped Filipino Christmas lantern symbolizes the Star of Bethlehem?',
            answer: 'Parol',
            hint: 'San Fernando, Pampanga is famous for giant versions of this',
            points: 100,
          },
          {
            id: 'q-pp-4',
            prompt:
              'Who is the Filipino singer-songwriter often called the "Father of Philippine Christmas Music" for his hit "Christmas in Our Hearts"?',
            answer: 'Jose Mari Chan',
            hint: 'His memes appear every September 1st!',
            points: 150,
          },
          {
            id: 'q-pp-5',
            prompt:
              'What round, red wax-coated cheese is a staple centerpiece on the Filipino Noche Buena table?',
            answer: 'Queso de Bola (Edam cheese)',
            hint: 'Often paired with pandesal and hamon',
            points: 150,
          },
        ],
      },
      {
        id: 'cat-christmas-classics',
        name: 'Christmas Classics & Traditions',
        description: 'Worldwide holiday lore, songs, and festive trivia for all ages.',
        color: '#15803d',
        compatibleModes: ['buzzer-trivia', 'gimme-5'],
        questions: [
          {
            id: 'q-cc-1',
            prompt:
              'In the song "The Twelve Days of Christmas", how many golden rings are given in total on the fifth day?',
            answer: 'Five (5) golden rings',
            hint: 'Sing the most famous dramatic line of the song!',
            points: 100,
          },
          {
            id: 'q-cc-2',
            prompt:
              'Which reindeer is NOT mentioned in the original 1823 poem "A Visit from St. Nicholas" ("\'Twas the Night Before Christmas")?',
            answer: 'Rudolph',
            hint: 'Created in 1939 for a Montgomery Ward storybook',
            points: 150,
          },
          {
            id: 'q-cc-3',
            prompt:
              'Which country is credited with starting the modern Christmas tree tradition in the 16th century?',
            answer: 'Germany',
            hint: 'Think of "O Tannenbaum"',
            points: 100,
          },
          {
            id: 'q-cc-4',
            prompt:
              'What beverage company helped popularize the modern red-and-white image of Santa Claus in the 1930s?',
            answer: 'Coca-Cola',
            hint: 'Illustrated by Haddon Sundblom',
            points: 100,
          },
          {
            id: 'q-cc-5',
            prompt:
              'In "Home Alone", where is the McCallister family flying when they accidentally leave Kevin behind?',
            answer: 'Paris, France',
            hint: 'In the sequel, Kevin ends up in New York',
            points: 150,
          },
        ],
      },
      {
        id: 'cat-holiday-music',
        name: 'Holiday Movies & Songs',
        description: 'Fast-finger pop culture questions on Christmas hits and films.',
        color: '#d97706',
        compatibleModes: ['buzzer-trivia'],
        questions: [
          {
            id: 'q-hm-1',
            prompt:
              'Which Mariah Carey song became the first holiday track to top the Billboard Hot 100 across multiple decades?',
            answer: 'All I Want for Christmas Is You',
            hint: 'Released in 1994 on the Merry Christmas album',
            points: 100,
          },
          {
            id: 'q-hm-2',
            prompt:
              'What is the name of the grumpy green creature who tries to steal Christmas from Whoville?',
            answer: 'The Grinch',
            hint: 'His dog is named Max',
            points: 100,
          },
          {
            id: 'q-hm-3',
            prompt:
              'In the movie "Elf", what are the four main food groups according to Buddy the Elf?',
            answer: 'Candy, candy canes, candy corns, and syrup',
            hint: 'All sweet!',
            points: 200,
          },
          {
            id: 'q-hm-4',
            prompt:
              'Which pop duo released the 1984 holiday hit "Last Christmas"?',
            answer: 'Wham! (George Michael & Andrew Ridgeley)',
            hint: '"Last Christmas, I gave you my heart..."',
            points: 150,
          },
        ],
      },
      ...createExtraTriviaCategories(),
    ],
    jeopardySets: createJeopardySeedSets(),
  };
}

let db = null;

export function initStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    db = createSeedData();
    saveStore();
  } else {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      db = JSON.parse(raw);
      if (!Array.isArray(db.admins)) db.admins = [];
      if (!Array.isArray(db.categories)) db.categories = [];
      if (!Array.isArray(db.jeopardySets) || db.jeopardySets.length === 0) {
        db.jeopardySets = createJeopardySeedSets();
        saveStore();
      } else {
        // Ensure each Jeopardy set has exactly one Golden Category (₱500 once per board)
        // and standard categories only have ₱50, ₱100, ₱200 (no ₱300 tiles).
        let migrated = false;
        for (const set of db.jeopardySets) {
          const cats = set.categories || [];
          const hasGolden = cats.some((c) => c.isGolden);
          if (!hasGolden && cats.length > 0) {
            const goldenIdx = cats.length >= 3 ? 2 : 0;
            cats.forEach((cat, idx) => {
              cat.isGolden = idx === goldenIdx;
            });
            migrated = true;
          }
          for (const cat of cats) {
            if (!cat.isGolden && Array.isArray(cat.questions)) {
              const filtered = cat.questions.filter(
                (q) => Number(q.value) !== 300 && Number(q.value) !== 500
              );
              if (filtered.length !== cat.questions.length) {
                cat.questions = filtered;
                migrated = true;
              }
            }
          }
        }
        // Append Set 4 ("Witty & Modern Pasko") to existing db.json without wiping Sets 1–3
        if (!db.jeopardySets.some((s) => s.id === 'jeopardy-set-4')) {
          db.jeopardySets.push(createJeopardySet4());
          migrated = true;
        }
        // Append 3 new buzzer-trivia categories without wiping existing categories
        for (const extraCat of createExtraTriviaCategories()) {
          if (!db.categories.some((c) => c.id === extraCat.id)) {
            db.categories.push(extraCat);
            migrated = true;
          }
        }
        if (migrated) saveStore();
      }
    } catch {
      db = createSeedData();
      saveStore();
    }
  }
  return db;
}

export function saveStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function getDb() {
  if (!db) initStore();
  return db;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(5).toString('hex')}`;
}
