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

export interface ChocolateCardItem {
  id: string;
  chocolateKey: 'choco_pie' | 'gems' | 'fuse' | 'pulse' | 'silk' | 'kitkat' | '5star' | 'kisses';
  chocolateName: string;
  topText: string;
  bottomText: string;
  cardPaperClass: string;
  tapeAccentClass: string;
  backHeading: string;
  backNote: string;
  backEmoji: string;
  tiltDeg: number;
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
  chocolateBox: {
    title: string;
    subtitle: string;
    boxTag: string;
    finaleLine: string;
    finaleSubline: string;
    cards: ChocolateCardItem[];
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
  senderSignature: 'Tera hi hu ❤️',

  openingIntroLine: 'Sunn na... tere liye ek chhota sa surprise banaya hai ✨',
  openingSubtitle: 'Happy Birthday meri jaan, meri fav insaan Namuu 💖',

  arrowOpeningLine: 'Kuch log bas hone se hi poori duniya khoobsurat bana dete hain...',
  arrowPromptLine: 'Seedha dil pe nishana laga ke dekh?',
  arrowRevealLine: 'AUR WO INSAAN TU HI HAI, NAMUU ❤️',

  gardenIntroLine: 'Har pyari cheez ki shuruaat bas ek chhote se touch se hoti hai 🌸',
  gardenBloomLine: 'Bilkul teri tarah Namuu — jahan tu hoti hai, sab kuch khil sa jata hai ✨',

  hourglassIntroLine: 'Kuch pal hamesha ke liye rakh lene ka mann karta hai ⏳💖',
  finalLetterTeaser: 'Ek last baat... aaj dil ki saari sacchi baatein tujhe batani hain 🥺💌',

  finalHeadline: 'Happy Birthday, Namuu! 🎂❤️',
  finalSubmessage: 'Saari duniya mein tu hi meri sabse fav aur apni hai yaar ✨💞',

  fiveCompliments: [
    'Tera dil itna saaf aur warm hai na, tere saath sach mein safe feel hota hai 🤍',
    'Teri ek smile kaafi hai mera poora bekar din fix krne ke liye ✨',
    'Itni strong hai tu, par phir bhi itni pyari aur soft — alag hi vibe hai teri Namuu 🌸',
    'Tu meri life mein aayi na, yehi sabse badi blessing hai mere liye 🥺❤️',
    'Meri duniya sach mein zyada shant, warm aur bright lagti hai jab tu saath hoti hai 🌙💖',
  ],

  scratchCard: {
    heading: 'Ek Chhota Sa Promise 💍✨',
    message:
      'Life jahan bhi le jaye, main hamesha tera sabse bada support rahunga — thoda bhondu hu par dil se sirf tera hi hu yaar 🥺❤️',
    subNote: 'Hamesha tera, Namuu 💞',
    photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.42_AM_ae850296.jpeg',
    objectPositionClass: 'object-center',
  },

  universeCard: {
    equationLeft: 'Meri Namuu',
    equationRight: 'Meri Duniya',
    subtitle: 'Itne bade aasmaan mein hazaro taare honge, mere liye sabse khaas tu hi hai Namuu ✨🌌',
    caption: 'Apni finger screen pe ghumake dekh',
    imageUrl: '/src/assets/images/twinkle_universe_cosmos_1796795425434.jpg',
  },

  heartMoments: {
    heartbeatWhispers: [
      'Aaram se press karke rakh... sun mera dil kaise sirf tere liye dhadakta hai 💓',
      'Har dhadkan mein bas ye dua rehti hai ki tu hamesha khush rahe... 🥺✨',
      'Teri hansi, wo raat wali baatein, teri har chhoti si nazar... 🌙',
      'Mera dil tujhme hi sukoon dhundta hai Namuu ❤️',
    ],
    heartbeatRevealTitle: 'Mera Dil Tere Liye Hi Dhadakta Hai, Namuu 💓✨',
    heartbeatRevealMessage:
      'Jab bhi thak jaye ya mood off ho na, bas ek baar apne dil pe hath rakh ke yaad kr lena — yahan ek pagal ladka hamesha tere liye pray kar raha hota hai aur tujhse bina shart pyaar krta hai 🥺❤️',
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
          'Raat ko 9:55 pe sirf mere liye snap download krna aur spotlight dekhte dekhte mera wait krna... yaar kaise na giru tere pyaar mein dobara har raat 🥺❤️',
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
          'Meri disciplined boss queen 💪✨ Subah 4:30 wale routines aur itni mehnat dekh ke sach mein bohot proud feel hota hai tujhpe Namuu 👑🌸',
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
          'Zero trauma, strong mindset, beech baat mein track se bhatak jaana, AUR "Jo mera h wo mera h" bolna — ye chaotic aur loyal side tera mera sabse fav hai 😭❤️✨',
      },
    ],
    openWhenNotes: [
      {
        id: 'when-low',
        emoji: '🌧️',
        label: 'Jab Mood Low Ho',
        subtitle: 'Heavy wale din ke liye',
        message:
          'Aankh band karke ek lambi saans le Namuu 🤍 Jab bhi sab kuch bohot heavy lage na, yaad rakhna tu akeli nhi hai. Main hamesha yahin hu — ek call ya ek msg door, tera mood theek krne aur chup chap sunne ke liye 🥺🫂❤️',
      },
      {
        id: 'when-miss-me',
        emoji: '🌙',
        label: 'Jab Meri Yaad Aaye',
        subtitle: 'Chup chaap raato mein',
        message:
          'Upar dekh, same aasmaan ke neeche hi hain hum dono 🌙✨ Distance kitna bhi ho, sach batau toh main already teri awaaz aur wo pyari aankhon ko miss kr raha hounga aur milne ke din gin raha hounga 💭💖',
      },
      {
        id: 'when-mad',
        emoji: '🥺',
        label: 'Jab Mujhpe Gussa Ho',
        subtitle: 'Emergency peace treaty',
        message:
          'Acha pehle hi bol deta hu — sorryyy yaar 🥺🙏 Kabhi kabhi bina soche kuch ajeeb bol deta hu ya thoda bhondu ban jata hu, par mera intention kabhi tujhe hurt krna nhi hota. Gussa chhod de, chocolates aur heels pakadne ke liye ready hu 🍫💗',
      },
      {
        id: 'when-doubt',
        emoji: '🌸',
        label: 'Jab Khud Pe Doubt Ho',
        subtitle: 'Bas ek gentle reminder',
        message:
          'Kaash 5 second ke liye meri aankhon se khud ko dekh paati Namuu ✨ Tu itni kind, sundar, strong aur alag hai na — kabhi khud ko chhota mat samajhna. Mujhe tere upar sach mein bohot garv hai 🌹❤️',
      },
    ],
    promises: [
      {
        id: 'prom-1',
        emoji: '🤝',
        text: 'Promise krta hu hamesha sununga — tere bade dreams bhi, 2 AM overthinking bhi aur din ki har chhoti si baat bhi.',
      },
      {
        id: 'prom-2',
        emoji: '👠',
        text: 'Promise krta hu teri heels bhi khushi se uthaunga aur har raaste pe tera haath pakad ke saath chalunga.',
      },
      {
        id: 'prom-3',
        emoji: '🛒',
        text: 'Promise krta hu late-night snack runs, pagal wali hansi aur boring dino ko bhi best memories banaunga.',
      },
      {
        id: 'prom-4',
        emoji: '🛡️',
        text: 'Promise krta hu apni galtiyo se seekh ke khud ko sudharunga aur tere liye ek aur behtar insaan banunga.',
      },
      {
        id: 'prom-5',
        emoji: '❤️',
        text: 'Promise krta hu tujhe kabhi akela nhi chhodunga, aur roz thoda aur pyaar krunga tujhse Namuu.',
      },
    ],
    promisesCompleteLine: 'Saare 5 promises dil mein lock ho gaye tere liye Namuu 💞✨',
  },

  chocolateBox: {
    title: 'Tere Liye Ek Chocolate Card Box 🍫🎁',
    subtitle: 'Box pe tap karke khol, aur ek ek karke hath se har card utha ke dekh',
    boxTag: 'For Namuu ❤️',
    finaleLine: 'Is box ki har chocolate meethi hai Namuu — par tujhse zyada meetha kuch nhi hai yaar ❤️',
    finaleSubline: 'Neeche kisi bhi card pe tap karke dobara utha ke dekh sakti hai ✨',
    cards: [
      {
        id: 'card-choco-pie',
        chocolateKey: 'choco_pie',
        chocolateName: 'Choco Pie',
        topText: 'Hello, My',
        bottomText: '',
        cardPaperClass: 'bg-[#fdfdfc]',
        tapeAccentClass: 'bg-rose-200/55',
        backHeading: 'Hello, My Choco Pie 🥧❤️',
        backNote:
          'Bahar se thodi tough ban ke rehti hai par andar se itni soft aur sweet hai yaar tu. Sach bolu toh mera sabse fav comfort insaan tu hi hai Namuu 🥺✨',
        backEmoji: '🥧',
        tiltDeg: -1.8,
      },
      {
        id: 'card-gems',
        chocolateKey: 'gems',
        chocolateName: 'Gems',
        topText: 'You Are',
        bottomText: 'To Me',
        cardPaperClass: 'bg-[#fdf5f8]',
        tapeAccentClass: 'bg-pink-200/55',
        backHeading: 'You Are Gems To Me 🌈💖',
        backNote:
          'Pehle mere din ekdum plain se niklte the, phir tu aayi aur poori life mein colour, hansi aur thodi pagal wali vibe bhar di. Kabhi change mat hona yaar ✨',
        backEmoji: '🌈',
        tiltDeg: 1.6,
      },
      {
        id: 'card-fuse',
        chocolateKey: 'fuse',
        chocolateName: 'Fuse',
        topText: 'When I See You My Mind',
        bottomText: '',
        cardPaperClass: 'bg-[#faf6fd]',
        tapeAccentClass: 'bg-purple-200/55',
        backHeading: 'Mera Mind Fuse Ho Jata Hai! ⚡💜',
        backNote:
          'Sach bata raha hu, teri wo aankhein ya ek chhoti si smile dekh lu na... mera dimag literal hang ho jata hai, bolna kya tha sab bhul jata hu 🦋❤️',
        backEmoji: '⚡',
        tiltDeg: -1.2,
      },
      {
        id: 'card-pulse',
        chocolateKey: 'pulse',
        chocolateName: 'Pulse',
        topText: 'But My Every',
        bottomText: 'Says',
        cardPaperClass: 'bg-[#f6faf6]',
        tapeAccentClass: 'bg-emerald-200/55',
        backHeading: 'Har Pulse Tujhe Yaad Krti Hai 💓💚',
        backNote:
          'Thodi khatti, thodi meethi, poori chaotic — par bhai dil ki har dhadkan sirf tera hi naam leti hai. "Jo mera h wo mera h!" 😆💞',
        backEmoji: '💓',
        tiltDeg: 1.5,
      },
      {
        id: 'card-silk',
        chocolateKey: 'silk',
        chocolateName: 'Silk',
        topText: 'With You, Life Feels Smooth As',
        bottomText: '',
        cardPaperClass: 'bg-[#f7f3fc]',
        tapeAccentClass: 'bg-violet-200/55',
        backHeading: 'Bilkul Silk Jaisi Sweet 💜🍫',
        backNote:
          'Tere saath baatein krna, chup chap teri kahaniyan sunna — sach mein itna soft aur addictive lagta hai ki kabhi khatam hi na ho 🥺🌹',
        backEmoji: '🍫',
        tiltDeg: -1.6,
      },
      {
        id: 'card-kitkat',
        chocolateKey: 'kitkat',
        chocolateName: 'KitKat',
        topText: 'On Busy Days, Take A',
        bottomText: 'With Me',
        cardPaperClass: 'bg-[#fcf8f6]',
        tapeAccentClass: 'bg-amber-100/65',
        backHeading: 'Thoda Break Le Liya Kr ❤️☕',
        backNote:
          'Subah 4:30 wala routine aur boards ka itna stress leti hai tu — beech beech mein thoda rest kar, snacks kha, aur yaad rakh tera support yahin hai 💪👑',
        backEmoji: '☕',
        tiltDeg: 1.2,
      },
      {
        id: 'card-5star',
        chocolateKey: '5star',
        chocolateName: '5 Star',
        topText: "You'll Always Be My",
        bottomText: 'Girl',
        cardPaperClass: 'bg-[#fdfaf0]',
        tapeAccentClass: 'bg-amber-200/55',
        backHeading: 'Meri 5-Star Girl ⭐💛',
        backNote:
          'Strong mindset, saaf dil, ekdum loyal aur itni pyari smile — sach bolu toh har janam mein tujhe 5 out of 5 stars hi dunga 🌟❤️',
        backEmoji: '⭐',
        tiltDeg: -1.4,
      },
      {
        id: 'card-kisses',
        chocolateKey: 'kisses',
        chocolateName: 'Kisses',
        topText: 'Sending You A Million',
        bottomText: 'Happy Birthday, Namuu ❤️',
        cardPaperClass: 'bg-[#f5f9fd]',
        tapeAccentClass: 'bg-sky-200/55',
        backHeading: 'Bht Saari Kisses, Namuu 😘💋',
        backNote:
          'Saari real hugs aur kisses bacha ke rakh raha hu jab agli baar milenge. Happy Birthday meri jaan — mujhe chhod ke kabhi mat jaana! 🎂❤️',
        backEmoji: '💋',
        tiltDeg: 1.1,
      },
    ],
  },

  vrindavanFlight: {
    invitationTitle: 'Chalo Ek Chhoti Si Sky Ride Pe, Namuu ✨',
    invitationSubtitle:
      'Final letter padhne se pehle, ek white unicorn clouds ke paar tujhe ek pyari si jagah le jane ke liye wait kr raha hai',
    photoRevealLine1:
      'Ek din wo saari jagah jahan jaane ka sapna dekha hai na, hum sach mein saath ghoom ke yaadein banayenge.',
    photoRevealLine2: 'Bas ek chhota sa kadam us sapne ke kareeb, Namuu ❤️',
    sisterPhotoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
    photoPositionClass: 'object-[45%_72%]',
    unicornModelUrl: '',
    arrivalHeadline: 'WELCOME TO VRINDAVAN, NAMUU ❤️',
    arrivalSubtext: 'Yamuna ke kinare shaanti, pyaar aur blessings hamesha tere aur humare saath rahein',
  },

  memories: [
    {
      id: 'mem-1',
      title: 'Lights Ke Beech Sirf Tu ✨',
      caption:
        'Itni saari stage lights aur confetti ke beech bhi meri nazar sirf tujhpe hi tiki thi Namuu ❤️',
      yearLabel: 'My Fav View',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
      objectPositionClass: 'object-[45%_72%]',
      artworkVariant: 'lanterns',
    },
    {
      id: 'mem-2',
      title: 'Har Kadam Tere Saath 🌙',
      caption:
        'Teri heels bhi khushi se utha ke chalunga har raaste pe, bas tu comfortable rahe aur hasti rahe 🤍',
      yearLabel: 'Always With You',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM__1__b33caf46.jpeg',
      objectPositionClass: 'object-[50%_45%]',
      artworkVariant: 'sunset',
    },
    {
      id: 'mem-3',
      title: 'Humare Pagal Moments 🛒',
      caption:
        'Late-night snacks, ajeeb poses, aur boring si shopping ko bhi best memory bana dena 😂💖',
      yearLabel: 'Partners in Crime',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.41_AM_decb996d.jpeg',
      objectPositionClass: 'object-[50%_38%]',
      artworkVariant: 'blossoms',
    },
    {
      id: 'mem-4',
      title: 'Mere Frame Mein Hamesha 🌸',
      caption:
        'Tere paas wo shant wale pal na, sach mein sabse warm aur safe jagah lagte hain duniya ki 🥺💞',
      yearLabel: 'Bas Hum Dono',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.42_AM_ae850296.jpeg',
      objectPositionClass: 'object-center',
      artworkVariant: 'garden',
    },
    {
      id: 'mem-5',
      title: 'Teri Wo Aankhein 👀✨',
      caption:
        'Bas ek second ki jhalak bhi kaafi hoti hai tera poora din bright banane ke liye, Namuu 💫',
      yearLabel: 'Saved Forever',
      photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM_512a418f.jpeg',
      objectPositionClass: 'object-center',
      artworkVariant: 'starlight',
    },
  ],

  wishes: [
    'Teri har subah sukoon aur smile ke saath shuru ho 🌅',
    'Jo bhi chupke se sapna dekhe na, sab poora ho jaye ✨',
    'Teri hansi se har jagah warmth bhar jaye 🌸',
    'Tujhe hamesha pata rahe ki tu kitni pyaari aur khaas hai ❤️',
    'Is saal bina maange bhi bohot saari khushiyan mile tujhe 🎁',
    'Teri acchai tujhe hazaar guna wapas mile 🤍',
    'Jo bhi raasta band ho, usse bhi better koi khul jaye ☀️',
    'Tere din health, peace aur chhoti chhoti khushiyon se bhare rahein 🌷',
    'Teri wo original wali vibe aur sparkle kabhi kam na ho Namuu ✨',
    'Har doubt se zyada strong tera confidence rahe 🦋',
    'Tere aas paas hamesha sacche aur loyal log rahein 💞',
    'Agar kabhi aansu aayein bhi toh sirf khushi ke aayein 🥺',
    'Naye saal mein humare saath bht saari memories judti rahein 🌙',
    'Teri saari mehnat aur 4:30 AM grind mast results laaye 🌟',
    'Shaam ko ghar aake hamesha safe aur calm feel ho 🕯️',
    'Teri smile bina tension ke roz khili rahe 😊',
    'Jahan bhi jaye, music aur magic tere saath chale 🎶',
    'Jo bhi dil se wish maange, perfect time pe mil jaye 🌠',
    'Tu khud pe hamesha proud feel kare 👑',
    'Life tere soft dil ke saath hamesha gently behave kare 🌹',
    'Aur sabse upar — ye tera sabse best birthday ho, meri jaan Namuu 🎂❤️',
  ],

  personalLetter: {
    salutation: 'Oye Meri Namuu, 🥺❤️',
    paragraphs: [
      'Dekh mujhe na badi badi fancy baatein likhni nhi aati, isliye sab kuch seedha apne words mein likh raha hu — bilkul waise hi jaise main tujhse text pe baat karta hu. Sabse pehle ek hi cheez bolni hai: mujhe chhod ke kabhi mat jaana yaar. 🥺❤️',
      'Haan ye possible hai ki main thoda slow hu, thoda pagal sa hu, thoda bhondu sa hu, kabhi kabhi thode ajeeb kaam kar deta hu, aur gussa bhi ho jata hu... par sach batau toh ye sab mera bachpana hai. 😔 Ab dekho, tere liye main ye sab bhi change kar sakta hu, par usse mujhe apni khushi sacrifice karni padegi... lekin phir bhi kuch cheezein aisi hain jinhe karne se main ek behtar aadmi ban sakta hu, aur wo cheezein main khud karta hu, khud ko sudharta hu. Isse tere anjane mein bhi main ek kadam aur behtar insaan ban jata hu — iske liye sach mein bht bht thankuu yaar. 🤍🙏',
      'Toh aaj tere birthday pe tujhe apne mann ki asli baat bata deta hu... jab bhi tu kisi dusre ladke se baat karti hai, ya unse bohot achhe se baat karti hai, mujhe bht bht jalan hoti hai. Aur jab kabhi tu mera support nhi leti, tabhi mujhe gussa aa jata hai — kyunki saari duniya mein tujhe hi toh main apna manta hu na. 🥺❤️‍🩹',
      'Aur uske alawa, main tujhe khush karne ke liye baaki saari cheezein kar sakta hu, par apna self respect toh aise tod nhi sakta na. Pata hai dikkat kya hai — main tere paas sahi se open up hi nhi ho pata, aur humare beech itni misunderstandings ho jaati hain. Aur sach mein iska ek hi reason hai ki ye sab text messages ke through hi ho raha hai. Mere ladke dost ke saath bhi ho jaati hain misunderstandings paas rehke bhi... tu toh phir bhi door hai yaar. 😔💬',
      'Main bas itna chahta hu ki hum thoda ek dusre ko samjhein, milke hasien, aur saari misunderstandings dheere dheere door ho jayein. Happy Birthday meri jaan Namuu 🎂🎉❤️ Khush reh, shine kr, aur hamesha mere saath rehna. BTW SORRY JITNI BAAR BHI HURT KIA HAI TUMHE APNI BAATO SE AND KAAM SE.. ;) 🥺🌹',
    ],
    closing: 'Dil se sirf tera,',
    signature: 'Tera hi pagal sa banda ❤️',
    photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
    photoPositionClass: 'object-[45%_72%]',
    photoCaption: 'Meri sabse apni, Namuu ❤️',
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
