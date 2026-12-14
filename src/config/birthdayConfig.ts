/**
 * ============================================================================
 * BIRTHDAY EXPERIENCE CONFIGURATION — NAMUU
 * ============================================================================
 * Edit any field below to customize names, messages, compliments, 21 wishes,
 * heart-touching activities, photographs, or background music.
 * ============================================================================
 */

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  yearLabel: string;
  /** Optional path to a real photo (e.g. "/assets/aistudio/..."). */
  photoUrl: string;
  /** Optional Tailwind object-position class for framing portrait/vertical photos. */
  objectPositionClass?: string;
  /** Fallback twilight art theme used when photoUrl is empty or fails to load. */
  artworkVariant: 'sunset' | 'lanterns' | 'blossoms' | 'starlight' | 'garden';
}

export interface OpenWhenNote {
  id: string;
  emoji: string;
  label: string;
  subtitle: string;
  message: string;
}

export interface PromiseItem {
  id: string;
  emoji: string;
  text: string;
}

export interface SavedChatLine {
  text: string;
  saved?: boolean;
}

export interface SavedChatMemory {
  id: string;
  emoji: string;
  title: string;
  tag: string;
  lines: SavedChatLine[];
  reactionNote: string;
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
    objectPositionClass?: string;
  };
  universeCard: {
    equationLeft: string;
    equationRight: string;
    subtitle: string;
    caption: string;
    imageUrl: string;
  };
  heartMoments: {
    heartbeatWhispers: string[];
    heartbeatRevealTitle: string;
    heartbeatRevealMessage: string;
    savedChats: SavedChatMemory[];
    openWhenNotes: OpenWhenNote[];
    promises: PromiseItem[];
    promisesCompleteLine: string;
  };
  vrindavanFlight: {
    invitationTitle: string;
    invitationSubtitle: string;
    photoRevealLine1: string;
    photoRevealLine2: string;
    /** Path to Namuu's photograph displayed during Phase 4 sky reveal. */
    sisterPhotoUrl: string;
    photoPositionClass?: string;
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
    photoPositionClass?: string;
    photoCaption: string;
  };
  music: {
    title: string;
    artist: string;
    /** Path to the continuous background song played across all scenes. */
    fullSongUrl: string;
    /** Highlight clip fallback. */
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
  sisterName: 'Namuu',
  nickname: 'Namuu',
  displayName: 'Namuu',
  senderSignature: 'Forever yours ❤️',

  openingIntroLine: 'Someone has prepared a little universe for you... ✨',
  openingSubtitle: 'A special birthday surprise for my favourite person, Namuu 💖',

  arrowOpeningLine: 'Some people make this world beautiful just by existing...',
  arrowPromptLine: 'Can you hit the heart?',
  arrowRevealLine: 'AND ONE OF THOSE PEOPLE IS YOU, NAMUU ❤️',

  gardenIntroLine: 'Every beautiful thing begins with a little touch. 🌸',
  gardenBloomLine: 'Just like you, Namuu — everything around you blooms. ✨',

  hourglassIntroLine: 'Some moments deserve to stay forever. ⏳💖',
  finalLetterTeaser: "One last thing... everything my heart wants to tell you tonight. 🥺💌",

  finalHeadline: 'Happy Birthday, Namuu! 🎂❤️',
  finalSubmessage: 'You will always be my favourite person in this whole wide world. ✨💞',

  fiveCompliments: [
    'Your kindness makes everyone around you feel safe, warm, and truly seen. 🤍',
    'Your smile has a quiet magic that fixes even my hardest days. ✨',
    'You carry so much grace, softness, and strength effortlessly, Namuu. 🌸',
    'Having you in my life is the greatest blessing I could ever ask for. 🥺❤️',
    'My entire world feels warmer, calmer, and brighter just because you exist. 🌙💖',
  ],

  scratchCard: {
    heading: 'A Golden Promise 💍✨',
    message:
      'No matter where life takes us, I will always be your biggest cheerleader, your safest home, and the luckiest guy in the world to call you mine. 🥺❤️',
    subNote: 'Always yours, Namuu 💞',
    photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.42_AM_ae850296.jpeg',
    objectPositionClass: 'object-center',
  },

  universeCard: {
    equationLeft: 'My Namuu',
    equationRight: 'My Universe',
    subtitle: 'In a sky full of billions of stars, you are my entire galaxy, Namuu. ✨🌌',
    caption: 'Move your finger across the cosmos',
    imageUrl: '/src/assets/images/twinkle_universe_cosmos_1796795425434.jpg',
  },

  heartMoments: {
    heartbeatWhispers: [
      'Press and hold gently... feel how steady my heart beats for you 💓',
      'Every beat carries a quiet prayer for your happiness... 🥺✨',
      'Every laugh, every late-night talk, every tiny glance at you... 🌙',
      'My heart found its favourite home the day it found you, Namuu ❤️',
    ],
    heartbeatRevealTitle: 'My Heart Beats For You, Namuu 💓✨',
    heartbeatRevealMessage:
      'Whenever life feels loud or heavy, put your hand on your heart and remember — somewhere out here, my heart is always beating in rhythm with yours, cheering for you and loving you endlessly. 🥺❤️',
    savedChats: [
      {
        id: 'chat-955',
        emoji: '🌙',
        title: '9:55 PM Snap & Waiting For Me',
        tag: 'Saved in Chat · Late Night',
        lines: [
          { text: 'Ekdm mindset strong rakh', saved: true },
          { text: 'Ki ye Krna h toh Krna hai', saved: true },
          { text: 'Faltu ki chize mt dekha kr' },
          { text: 'Usse maza toh aayega....lekin tu jb phone rakh dega sb bhul jyega', saved: true },
          { text: 'Usse dimaag bhout kharab ho jata h', saved: true },
          { text: 'Maine abhi kaam kr diya hai bhout' },
          { text: 'Game chor diya hai' },
          { text: 'Meko mujhpe bhout control h' },
          { text: 'Jo Krna h wo Krna most of the time' },
          { text: 'Game chor di' },
          { text: 'Log in nhi krri' },
          { text: 'Mn krta toh bhi nhi' },
          { text: 'Reels din pe bs 15-30 minutes', saved: true },
          { text: 'Insta, snap, youtube sb pe' },
          { text: 'Bs snap raat ko 9:55 pe download krti hu', saved: true },
          { text: 'Ya jb late ho jati hu toh bhi krti hu' },
          { text: 'Tu ni hota toh spotlight dekhte dekhte tera wait krti hu', saved: true },
        ],
        reactionNote:
          'Downloading Snap at 9:55 PM and watching Spotlight just to wait for me... how could I not fall for you all over again every single night, Namuu? 🥺❤️',
      },
      {
        id: 'chat-430',
        emoji: '⏰',
        title: '4:30 AM Glow-Up & Boards Grind',
        tag: 'Saved in Chat · Boss Mode',
        lines: [
          { text: 'Klse firse karungi 4:30 pe uth k', saved: true },
          { text: '30 min workout' },
          { text: '6 bje school k liye niklo' },
          { text: 'Wapis aakr 1 hour rest' },
          { text: 'Fir coaching chale jaungi ja toh ghar pe hi padhai' },
          { text: 'Fir coaching se aakr thodi modi padhai' },
          { text: 'Fir 11 bje tk so jaungi' },
          { text: 'No procrastination', saved: true },
          { text: 'No junk food' },
          { text: 'No sugar' },
          { text: 'No doomscrolling' },
          { text: 'Bsss' },
          { text: 'Boards k result aate tk glow up bhi ho jyega', saved: true },
          { text: 'And marks k liye toh padhai chl hi rhi hai', saved: true },
        ],
        reactionNote:
          'My disciplined, hardworking queen 💪✨ Watching you plan your 4:30 AM routines and chase your goals makes me so ridiculously proud of you every day. 👑🌸',
      },
      {
        id: 'chat-mera',
        emoji: '😆',
        title: 'Jo Mera Hai Wo Mera Hai',
        tag: 'Saved in Chat · Iconic Namuu',
        lines: [
          { text: 'Mera dimag esa h ki...koi meko es mentally hurt kr hi nhi skta', saved: true },
          { text: 'Like dosto pe, gharwale' },
          { text: 'Trauma nhi h mere pass' },
          { text: 'Esa nhi h ki kuch hua hi nhi h mere sath' },
          { text: 'Lekin log usse as a trauma lekr chlte h' },
          { text: 'And mai usse let it go bol kr chor deti hu' },
          { text: 'Koi fyda nhi usse pakad k rakhne ka' },
          { text: 'Isliye' },
          { text: 'Mera mind bada healthy h', saved: true },
          { text: 'According to me 😭😅😅' },
          { text: 'Mtlb control bhout h mujh pe', saved: true },
          { text: 'Most of the chizo pe' },
          { text: 'Gussa bhi control ho jata h' },
          { text: 'Ha ab jealousy wali chiz bich pe mt laiyo' },
          { text: 'Uspe toh mere dost ho, mera banda ho' },
          { text: 'Jo mera h wo mera h', saved: true },
          { text: 'Baki duniya m** chudaye' },
          { text: 'Abe kaha se kaha chale gyi' },
          { text: 'Ni samjh pe aara 😆😆🤭' },
          { text: 'Chl tu bs ye kehna tha' },
          { text: 'Mindset strong rakh' },
          { text: 'Clear reh ki teko kya chaiye', saved: true },
          { text: 'Koi faltu chize krne k pehele soch liya kr' },
        ],
        reactionNote:
          'Zero trauma, strong mindset, randomly going off track mid-speech, AND saying "Jo mera h wo mera h" — this chaotic, fiercely loyal side of you is my favourite thing in the world. 😭❤️✨',
      },
    ],
    openWhenNotes: [
      {
        id: 'when-low',
        emoji: '🌧️',
        label: 'When You Feel Low',
        subtitle: 'Open on heavy days',
        message:
          "Close your eyes and take one slow breath, Namuu 🤍 Even on days when everything feels too heavy, you never have to carry the world alone. I am always right here — one call, one hug, one quiet moment away — ready to hold your hand until the storm passes. 🥺🫂❤️",
      },
      {
        id: 'when-miss-me',
        emoji: '🌙',
        label: 'When You Miss Me',
        subtitle: 'Open on quiet nights',
        message:
          "Look up at the same sky tonight, my love 🌙✨ No matter the distance between us right now, I'm probably already thinking about your voice, your eyes, and counting down the hours until I get to see that gorgeous smile in person again. 💭💖",
      },
      {
        id: 'when-mad',
        emoji: '🥺',
        label: "When You're Mad At Me",
        subtitle: 'Emergency peace treaty',
        message:
          "Okay first of all — I'm already sorryyy 🥺🙏 Even when I say something silly or act clueless, my heart only ever wants to see you happy. Let me bring your favourite snacks, hold your heels, and do whatever it takes to earn back that smile. 🍫💗",
      },
      {
        id: 'when-doubt',
        emoji: '🌸',
        label: 'When You Doubt Yourself',
        subtitle: 'A gentle reminder',
        message:
          "I wish you could borrow my eyes for just five seconds, Namuu ✨ You would see someone extraordinarily kind, deeply beautiful, resilient, and effortlessly special. Never shrink yourself for anyone — you are pure magic, and I'm endlessly proud of you. 🌹❤️",
      },
    ],
    promises: [
      {
        id: 'prom-1',
        emoji: '🤝',
        text: 'I promise to always listen — to your big dreams, your 2 AM overthinking, and every tiny story about your day.',
      },
      {
        id: 'prom-2',
        emoji: '👠',
        text: 'I promise to gladly carry your heels, hold your hand, and walk right beside you down every road ahead.',
      },
      {
        id: 'prom-3',
        emoji: '🛒',
        text: 'I promise endless late-night snack runs, chaotic laughs, and turning the most ordinary days into our best memories.',
      },
      {
        id: 'prom-4',
        emoji: '🛡️',
        text: 'I promise to protect your peace, wipe away your tears, and be your safest place whenever the world gets loud.',
      },
      {
        id: 'prom-5',
        emoji: '❤️',
        text: 'I promise to keep choosing you, admiring you, and loving you a little more every single day, Namuu.',
      },
    ],
    promisesCompleteLine: 'All 5 promises sealed forever in my heart for you, Namuu 💞✨',
  },

  vrindavanFlight: {
    invitationTitle: 'A Sky Journey Awaits, Namuu ✨',
    invitationSubtitle:
      'Before your final love letter, a winged white unicorn is waiting beyond the clouds to carry you somewhere truly magical.',
    photoRevealLine1:
      "One day, may all the places we've dreamed of visiting become memories we've actually lived together.",
    photoRevealLine2: "Let's take one little step closer to that dream, Namuu. ❤️",
    sisterPhotoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
    photoPositionClass: 'object-[45%_72%]',
    unicornModelUrl: '',
    arrivalHeadline: 'WELCOME TO VRINDAVAN, NAMUU ❤️',
    arrivalSubtext: 'By the golden banks of the Yamuna, may peace, love, and grace always surround us.',
  },

  memories: [
    {
      id: 'mem-1',
      title: 'Under the Festival Lights ✨',
      caption:
        'Even under a thousand stage lights and falling confetti, you were the only thing I could look at, Namuu. ❤️',
      yearLabel: 'My Favourite View',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
      objectPositionClass: 'object-[45%_72%]',
      artworkVariant: 'lanterns',
    },
    {
      id: 'mem-2',
      title: 'Every Step Behind You 🌙',
      caption:
        "I'll gladly carry your heels down every road we walk, just to keep you comfortable and smiling. 🤍",
      yearLabel: 'Always By Your Side',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM__1__b33caf46.jpeg',
      objectPositionClass: 'object-[50%_45%]',
      artworkVariant: 'sunset',
    },
    {
      id: 'mem-3',
      title: 'Our Chaotic Adventures 🛒',
      caption:
        'Late-night snack runs, silly poses, and turning the most ordinary errands into my favourite memories. 😂💖',
      yearLabel: 'Partners in Crime',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.41_AM_decb996d.jpeg',
      objectPositionClass: 'object-[50%_38%]',
      artworkVariant: 'blossoms',
    },
    {
      id: 'mem-4',
      title: 'In My Frame Forever 🌸',
      caption:
        'Quiet moments up close with you feel like the softest, warmest place in the entire world. 🥺💞',
      yearLabel: 'Just Us Two',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.42_AM_ae850296.jpeg',
      objectPositionClass: 'object-center',
      artworkVariant: 'garden',
    },
    {
      id: 'mem-5',
      title: 'Those Eyes 👀✨',
      caption:
        'Even a fleeting glimpse of your eyes is enough to stop time and brighten my whole day, Namuu. 💫',
      yearLabel: 'Saved Forever',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM_512a418f.jpeg',
      objectPositionClass: 'object-center',
      artworkVariant: 'starlight',
    },
  ],

  wishes: [
    'May your mornings always begin with peace in your heart. 🌅',
    'May every dream you whisper quietly find its way to you. ✨',
    'May laughter echo through every room you walk into. 🌸',
    'May you always know how deeply loved and cherished you are. ❤️',
    'May unexpected blessings surprise you all year long. 🎁',
    'May your kindness return to you multiplied a thousand times. 🤍',
    'May every closed door lead you to somewhere even brighter. ☀️',
    'May your days be rich with warmth, health, and gentle joy. 🌷',
    'May you never lose the sparkle that makes you, Namuu. ✨',
    'May your courage always be stronger than any doubt. 🦋',
    'May the love and people around you stay genuine, warm, and loyal. 💞',
    'May every tear this year only be a tear of happiness. 🥺',
    'May new adventures fill our calendar with wonder. 🌙',
    'May your hard work bloom into proud, unforgettable milestones. 🌟',
    'May quiet evenings always feel comforting and safe. 🕯️',
    'May your smile stay effortless and radiant every single day. 😊',
    'May beauty, music, and magic meet you wherever you travel. 🎶',
    'May every wish you hold closest come true in perfect timing. 🌠',
    'May you always feel proud of the incredible person you are. 👑',
    'May life treat your tender heart with the gentlest grace. 🌹',
    'And above all — may this be your happiest birthday yet, my dearest Namuu. 🎂❤️',
  ],

  personalLetter: {
    salutation: 'My Dearest Namuu, 🥺❤️',
    paragraphs: [
      "I know I don't always find the prettiest words when my heart is full, so I wanted to build this little universe just for you — a quiet place where you can feel even a tiny fraction of how much you truly mean to me. 🌌✨ Before you came into my life, days used to just pass by, one after another, without much magic in them. And then you walked in with that warm smile, those expressive eyes, and that gentle heart of yours, and suddenly even the simplest, most ordinary days started feeling like my favourite memories. 🤍🌸",
      "You have no idea how deeply you've changed my world just by being yourself, Namuu. 🥺💞 I love the way you light up a whole room without even trying, the way your laugh makes all my stress disappear in a second, and the way even our silliest chaotic moments — snack runs, late-night talks, quiet walks where I'd happily carry your heels down any street — stay replaying in my head long after the night is over. 🌙🛒👠 Everything feels softer, safer, and infinitely more beautiful whenever I'm sharing it with you. 💖",
      "On your birthday today, my biggest prayer is that life treats your tender heart with the gentlest grace. 🙏✨ I hope you never, ever doubt how rare and precious you are — not on tired days, not when overthinking creeps in at midnight, not ever. Whenever the world feels heavy or loud, I want you to remember that you always have a safe home right here in my arms, someone who will always listen, always protect your peace, always wipe your tears, and always be your loudest cheerleader. 🫂🛡️🌹",
      "Thank you for being my calm in the chaos, my favourite notification, my best friend, and the sweetest part of every single day. 💌✨ I don't know everything the future holds, but I know one thing with all my heart: I want to keep walking beside you through every season, collecting a thousand more photographs, laughing over dumb jokes, chasing dreams together, and loving you a little deeper with every birthday that comes. 💍💫",
      "Happy Birthday, my love, my Namuu. 🎂🎉❤️ May this year bring you endless smiles, answered prayers, gentle mornings, and every beautiful thing your heart has ever wished for — because nobody in this whole world deserves it more than you. 🥳🌸💞",
    ],
    closing: 'Forever & always yours,',
    signature: 'Always by your side ❤️✨',
    photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
    photoPositionClass: 'object-[45%_72%]',
    photoCaption: 'My favourite person, Namuu ❤️',
  },

  music: {
    title: 'I Think They Call This Love',
    artist: 'Elliot James Reay',
    fullSongUrl: '/assets/audio/i-think-they-call-this-love.mp3',
    audioUrl: '/assets/audio/i-think-they-call-this-love.mp3',
    volume: 0.62,
  },

  sceneSettings: {
    particleDensity: 'high',
    letterTypingSpeedMs: 22,
    enableSlowMotionImpact: true,
  },
};
