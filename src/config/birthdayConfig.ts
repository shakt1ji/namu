/**
 * ============================================================================
 * BIRTHDAY EXPERIENCE CONFIGURATION — TWINKLE DIDI
 * ============================================================================
 * Edit any field below to customize names, messages, compliments, 21 wishes,
 * photographs, or background music without touching any scene code.
 *
 * To add your own photographs:
 *   1. Place image files inside `/public/photos/` (e.g., `/public/photos/1.jpg`)
 *   2. Set `photoUrl: "/photos/1.jpg"` on any memory item or letter photo below.
 *   3. Leave `photoUrl: ""` to display the built-in dreamy keepsake artwork.
 * ============================================================================
 */

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  yearLabel: string;
  /** Optional path to a real photo (e.g. "/photos/memory-1.jpg"). */
  photoUrl: string;
  /** Fallback twilight art theme used when photoUrl is empty or fails to load. */
  artworkVariant: 'sunset' | 'lanterns' | 'blossoms' | 'starlight' | 'garden';
}

export interface BirthdayConfig {
  sisterName: string;
  nickname: string;
  displayName: string;
  senderSignature: string;
  openingIntroLine: string;
  openingSubtitle: string;
  arrowOpeningLine: string;
  arrowPromptLine: string;
  arrowRevealLine: string;
  gardenIntroLine: string;
  gardenBloomLine: string;
  hourglassIntroLine: string;
  finalLetterTeaser: string;
  finalHeadline: string;
  finalSubmessage: string;
  fiveCompliments: string[];
  scratchCard: {
    heading: string;
    message: string;
    subNote: string;
    photoUrl: string;
  };
  universeCard: {
    equationLeft: string;
    equationRight: string;
    subtitle: string;
    caption: string;
    imageUrl: string;
  };
  vrindavanFlight: {
    invitationTitle: string;
    invitationSubtitle: string;
    photoRevealLine1: string;
    photoRevealLine2: string;
    /** Path to Twinkle's real photograph (e.g. "/photos/twinkle.jpg"). Displayed unchanged in Phase 4. */
    sisterPhotoUrl: string;
    /** Optional path to a rigged GLB/GLTF 3D unicorn model (e.g. "/models/unicorn.glb"). Uses procedural 3D unicorn when empty. */
    unicornModelUrl: string;
    arrivalHeadline: string;
    arrivalSubtext: string;
  };
  memories: MemoryItem[];
  wishes: string[];
  personalLetter: {
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
    photoUrl: string;
    photoCaption: string;
  };
  music: {
    title: string;
    /** Optional path to a full-length MP3 file (e.g. "/assets/audio/full-song.mp3"). */
    fullSongUrl: string;
    /** Highlight chorus clip played softly at milestone moments. */
    audioUrl: string;
    volume: number;
  };
  sceneSettings: {
    particleDensity: 'low' | 'medium' | 'high';
    letterTypingSpeedMs: number;
    enableSlowMotionImpact: boolean;
  };
}

export const birthdayConfig: BirthdayConfig = {
  sisterName: 'Twinkle',
  nickname: 'Didi',
  displayName: 'Twinkle Didi',
  senderSignature: 'Your little brother',

  openingIntroLine: 'Someone has prepared a little universe for you...',
  openingSubtitle: 'A special surprise for my favourite Didi, Twinkle',

  arrowOpeningLine: 'Some people make this world beautiful just by existing...',
  arrowPromptLine: 'Can you hit the heart?',
  arrowRevealLine: 'AND ONE OF THOSE PEOPLE IS YOU, TWINKLE',

  gardenIntroLine: 'Every beautiful thing begins with a little touch.',
  gardenBloomLine: 'Just like you, Twinkle Didi — everything around you blooms.',

  hourglassIntroLine: 'Some moments deserve to stay forever.',
  finalLetterTeaser: "One last thing... something I don't always say.",

  finalHeadline: 'Happy Birthday, Twinkle Didi!',
  finalSubmessage: 'You will always be my favourite person.',

  fiveCompliments: [
    'Your kindness makes everyone feel safe and seen.',
    'Your smile has a way of lighting up the quietest rooms.',
    'You carry strength and grace effortlessly, Twinkle.',
    'Having you as my sister is the greatest gift of my life.',
    'The world is softer, warmer, and brighter because of you.',
  ],

  scratchCard: {
    heading: 'A Golden Promise',
    message: 'No matter how old we grow, I will always be your biggest cheerleader, your safe place, and the luckiest little brother in the world.',
    subNote: 'Always here for you, Twinkle Didi',
    photoUrl: '',
  },

  universeCard: {
    equationLeft: 'My Didi',
    equationRight: 'My Universe',
    subtitle: 'In a sky full of billions of stars, you are my entire galaxy, Twinkle.',
    caption: 'Move your finger across the cosmos',
    imageUrl: '/src/assets/images/twinkle_universe_cosmos_1796795425434.jpg',
  },

  vrindavanFlight: {
    invitationTitle: 'A Sky Journey Awaits, Twinkle Didi',
    invitationSubtitle:
      'Before the final surprise, a winged white unicorn is waiting beyond the clouds to carry you somewhere truly special.',
    photoRevealLine1:
      "One day, may all the places you've dreamed of become memories you've actually lived.",
    photoRevealLine2: "Let's take one little step closer to that dream. ❤️",
    sisterPhotoUrl: '',
    unicornModelUrl: '',
    arrivalHeadline: 'WELCOME TO VRINDAVAN, TWINKLE ❤️',
    arrivalSubtext: 'By the golden banks of the Yamuna, may peace and grace always surround you.',
  },

  memories: [
    {
      id: 'mem-1',
      title: 'Endless Warmth',
      caption: 'For all the quiet times you listened without ever judging.',
      yearLabel: 'Always',
      photoUrl: '',
      artworkVariant: 'sunset',
    },
    {
      id: 'mem-2',
      title: 'Shared Laughter',
      caption: 'The kind of laughter that turns ordinary days into treasures.',
      yearLabel: 'Forever',
      photoUrl: '',
      artworkVariant: 'blossoms',
    },
    {
      id: 'mem-3',
      title: 'Guiding Light',
      caption: 'Thank you for always looking out for me, even from afar.',
      yearLabel: 'Every Chapter',
      photoUrl: '',
      artworkVariant: 'lanterns',
    },
    {
      id: 'mem-4',
      title: 'Under the Same Stars',
      caption: 'Here is to every beautiful chapter still waiting ahead for you, Twinkle.',
      yearLabel: 'Today & Beyond',
      photoUrl: '',
      artworkVariant: 'starlight',
    },
  ],

  wishes: [
    'May your mornings always begin with peace in your heart.',
    'May every dream you whisper quietly find its way to you.',
    'May laughter echo through every room you walk into.',
    'May you always know how deeply loved and valued you are.',
    'May unexpected blessings surprise you all year long.',
    'May your kindness return to you multiplied a thousand times.',
    'May every closed door lead you to somewhere even brighter.',
    'May your days be rich with warmth, health, and gentle joy.',
    'May you never lose the sparkle that makes you, Twinkle.',
    'May your courage always be stronger than any doubt.',
    'May friendships around you stay genuine, warm, and loyal.',
    'May every tear this year only be a tear of happiness.',
    'May new adventures fill your calendar with wonder.',
    'May your hard work bloom into proud, unforgettable milestones.',
    'May quiet evenings always feel comforting and safe.',
    'May your smile stay effortless and radiant every single day.',
    'May beauty, music, and magic meet you wherever you travel.',
    'May every wish you hold closest come true in perfect timing.',
    'May you always feel proud of the incredible person you are.',
    'May life treat your tender heart with the gentlest grace.',
    'And above all — may this be your happiest birthday yet, Twinkle Didi.',
  ],

  personalLetter: {
    salutation: 'Dear Twinkle Didi,',
    paragraphs: [
      'I may not always express everything, but you are one of the most special people in my life.',
      'I hope your life is filled with happiness, beautiful opportunities, endless smiles and dreams coming true.',
      'No matter how much life changes, I will always be cheering for you.',
      'You deserve all the beautiful things this world has to offer.',
      'Happy Birthday, Didi.',
    ],
    closing: 'With love,',
    signature: 'Your little brother',
    photoUrl: '',
    photoCaption: 'For my favourite Didi, Twinkle',
  },

  music: {
    title: 'I Think They Call This Love',
    fullSongUrl: '',
    audioUrl: '/assets/audio/i-think-they-call-this-love.mp3',
    volume: 0.55,
  },

  sceneSettings: {
    particleDensity: 'high',
    letterTypingSpeedMs: 26,
    enableSlowMotionImpact: true,
  },
};
