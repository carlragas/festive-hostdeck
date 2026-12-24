export function createExtraTriviaCategories() {
  return [
    {
      id: 'cat-stock-knowledge',
      name: 'Stock Knowledge & Everyday Classics',
      description: 'Universal general knowledge trivia everyone from Gen Z to Lolo & Lola can buzz in on!',
      color: '#2563eb',
      compatibleModes: ['buzzer-trivia'],
      questions: [
        {
          id: 'q-sk-1',
          prompt: 'What is the largest organ of the human body?',
          answer: 'The skin',
          hint: 'You can see it on the outside from head to toe.',
          points: 100,
        },
        {
          id: 'q-sk-2',
          prompt: 'What is the capital city of Australia?',
          answer: 'Canberra',
          hint: "Careful—it's NOT Sydney or Melbourne!",
          points: 100,
        },
        {
          id: 'q-sk-3',
          prompt: 'How many sides does a standard stop sign have?',
          answer: '8 (an octagon)',
          hint: 'Same number of legs as a spider.',
          points: 100,
        },
        {
          id: 'q-sk-4',
          prompt: 'What is the chemical symbol for gold?',
          answer: 'Au',
          hint: 'Two letters from the Latin word "aurum."',
          points: 100,
        },
        {
          id: 'q-sk-5',
          prompt: 'Who painted the Mona Lisa?',
          answer: 'Leonardo da Vinci',
          hint: 'Famous Italian Renaissance artist and inventor.',
          points: 100,
        },
        {
          id: 'q-sk-6',
          prompt: 'Which ocean is the largest and deepest on Earth?',
          answer: 'The Pacific Ocean',
          hint: 'It lies right to the east of the Philippines.',
          points: 100,
        },
        {
          id: 'q-sk-7',
          prompt:
            'In a standard deck of playing cards, which King is the only one without a mustache?',
          answer: 'The King of Hearts',
          hint: 'Think of the red suit associated with love.',
          points: 100,
        },
        {
          id: 'q-sk-8',
          prompt: 'What is the hardest natural substance on Earth?',
          answer: 'Diamond',
          hint: 'Often set on engagement rings.',
          points: 100,
        },
        {
          id: 'q-sk-9',
          prompt: 'How many hearts does an octopus have?',
          answer: '3',
          hint: 'More than two, fewer than four.',
          points: 100,
        },
        {
          id: 'q-sk-10',
          prompt: 'Which country is known as the "Land of the Rising Sun"?',
          answer: 'Japan',
          hint: 'Home of sushi, anime, and Mount Fuji.',
          points: 100,
        },
      ],
    },
    {
      id: 'cat-witty-trick',
      name: 'Witty & Trick Questions',
      description: 'Listen closely! Clever riddles and trick questions that reward quick thinkers.',
      color: '#9333ea',
      compatibleModes: ['buzzer-trivia'],
      questions: [
        {
          id: 'q-wt-1',
          prompt:
            'If a rooster lays an egg on the very top of a slanted roof, which way does the egg roll?',
          answer: "Neither — roosters don't lay eggs",
          hint: 'Listen closely to what kind of chicken it is!',
          points: 100,
        },
        {
          id: 'q-wt-2',
          prompt: 'Which month of the year has 28 days?',
          answer: 'All 12 of them',
          hint: "Don't overthink February—read the question carefully.",
          points: 100,
        },
        {
          id: 'q-wt-3',
          prompt:
            'If you are running in a race and you overtake the person in 2nd place, what place are you in?',
          answer: '2nd place',
          hint: "You took their spot, not the leader's!",
          points: 100,
        },
        {
          id: 'q-wt-4',
          prompt: 'What gets wetter the more it dries?',
          answer: 'A towel',
          hint: 'You use it right after taking a shower.',
          points: 100,
        },
        {
          id: 'q-wt-5',
          prompt:
            'If it takes 5 minutes to boil 1 egg, how long does it take to boil 5 eggs in the same pot?',
          answer: '5 minutes',
          hint: 'They all boil at the same time!',
          points: 100,
        },
        {
          id: 'q-wt-6',
          prompt:
            'Before Mount Everest was discovered, what was the highest mountain in the world?',
          answer: 'Mount Everest (it was still the highest—just undiscovered)',
          hint: "Discovering it didn't make it grow!",
          points: 100,
        },
        {
          id: 'q-wt-7',
          prompt:
            'What has keys that open no locks, space but no room, and lets you enter but never go inside?',
          answer: 'A keyboard',
          hint: "You're probably using one on a laptop or PC.",
          points: 100,
        },
        {
          id: 'q-wt-8',
          prompt:
            'An electric train is traveling south at 100 km/h while the wind is blowing north at 20 km/h. Which way does the smoke blow?',
          answer: "There is no smoke — it's an electric train",
          hint: 'Check what powers the train.',
          points: 100,
        },
        {
          id: 'q-wt-9',
          prompt:
            'A cowboy rides into town on Friday, stays three days, and leaves on Friday. How is that possible?',
          answer: 'His horse is named Friday',
          hint: '"Friday" isn\'t just a day of the week here.',
          points: 100,
        },
        {
          id: 'q-wt-10',
          prompt: 'What English word is always spelled incorrectly in the dictionary?',
          answer: '"Incorrectly"',
          hint: 'Take the question literally!',
          points: 100,
        },
      ],
    },
    {
      id: 'cat-holiday-crowd',
      name: 'Holiday & Crowd Favorites',
      description: 'Festive Christmas classics, carols, and beloved Filipino holiday favorites!',
      color: '#0f766e',
      compatibleModes: ['buzzer-trivia'],
      questions: [
        {
          id: 'q-hc-1',
          prompt:
            'In the movie Home Alone, what is the full name of the boy accidentally left behind?',
          answer: 'Kevin McCallister (accept "Kevin")',
          hint: 'His mom screams his first name on the airplane!',
          points: 100,
        },
        {
          id: 'q-hc-2',
          prompt: 'According to "The Twelve Days of Christmas," how many French hens are given?',
          answer: '3',
          hint: 'Right after "two turtle doves."',
          points: 100,
        },
        {
          id: 'q-hc-3',
          prompt: 'In "Jingle Bells," what kind of sleigh is it fun to ride in?',
          answer: 'A one-horse open sleigh',
          hint: '"Oh what fun it is to ride in a..."',
          points: 100,
        },
        {
          id: 'q-hc-4',
          prompt: 'Which country originally started the tradition of putting up a Christmas tree?',
          answer: 'Germany',
          hint: 'European country famous for Oktoberfest and Tannenbaum.',
          points: 100,
        },
        {
          id: 'q-hc-5',
          prompt: 'What is the first name of Mr. Scrooge in A Christmas Carol?',
          answer: 'Ebenezer',
          hint: 'Starts with the letter "E."',
          points: 100,
        },
        {
          id: 'q-hc-6',
          prompt: 'In "Frosty the Snowman," what item made Frosty come to life?',
          answer: 'An old silk hat',
          hint: 'Placed right on top of his head.',
          points: 100,
        },
        {
          id: 'q-hc-7',
          prompt:
            'Which beverage company is credited with popularizing the modern image of Santa Claus in a red-and-white suit in its 1930s ads?',
          answer: 'Coca-Cola',
          hint: 'Classic red-labeled soda.',
          points: 100,
        },
        {
          id: 'q-hc-8',
          prompt: 'In the Philippines, on what date does Simbang Gabi traditionally begin?',
          answer: 'December 16',
          hint: 'Nine mornings before Christmas Day.',
          points: 100,
        },
        {
          id: 'q-hc-9',
          prompt:
            'What traditional purple Filipino Christmas delicacy is steamed in bamboo tubes and topped with butter, grated coconut, and muscovado sugar?',
          answer: 'Puto Bumbong',
          hint: 'Always sold outside church right next to Bibingka.',
          points: 100,
        },
        {
          id: 'q-hc-10',
          prompt:
            'Who is the Filipino singer-songwriter famous for "Christmas in Our Hearts" who practically owns the "Ber" months?',
          answer: 'Jose Mari Chan',
          hint: 'Starts peeking out of memes every September 1.',
          points: 100,
        },
      ],
    },
  ];
}
