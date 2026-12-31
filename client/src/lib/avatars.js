export const AVATAR_GROUPS = [
  {
    id: 'holiday',
    label: 'Holiday',
    icon: '🎄',
    items: ['🎅', '🤶', '⛄', '🦌', '🎄', '🎁', '⭐', '🔔', '🧝', '🍪', '❄️', '🕯️'],
  },
  {
    id: 'party',
    label: 'Party',
    icon: '🎉',
    items: ['🍗', '🧀', '🎂', '🍩', '🍫', '☕', '🥂', '🎉', '🎊', '🎤', '🎸', '👑'],
  },
  {
    id: 'cute',
    label: 'Fun',
    icon: '🐾',
    items: ['🐶', '🐱', '🐼', '🦊', '🐧', '🐻', '🦄', '🐸', '🦁', '🦋', '😎', '🤩'],
  },
];

export const AVATARS = AVATAR_GROUPS.flatMap((g) => g.items);
