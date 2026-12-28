/* =====================================================
   THIS IS THE ONLY FILE YOU NEED TO EDIT.
   Change only the text between the quotes, or the numbers.
   Keep every quote mark and comma where it is.
   ===================================================== */
const SITE = {

  // Contact
  whatsapp: '8801303946873',            // digits only, with country code
  whatsappShown: '+880 1303-946873',    // how it looks on the page
  email: 'bakibillahedits@gmail.com',
  drive: 'https://drive.google.com/drive/folders/1QYq3rYYHDUI9JHAKIQQcZIDWpC-HP3Kp',

  // Your profiles. Paste the full link between the quotes. An empty one is not shown.
  profiles: {
    Fiverr: 'https://www.fiverr.com/bakibillahedits',
    Upwork: '',
    'Freelancer.com': '',
    YouTube: '',
    Facebook: '',
    Instagram: ''
  },

  // About section
  about: [
    "I'm Baki Billah, a video editor and motion designer from Bangladesh. I've been editing for 2 years. I edit reels, YouTube videos and product promos, and I also make motion graphics, AI video and logo animations.",
    "I am more comfortable writing English than speaking it, so I take briefs and feedback in writing. You also get a clear record of every change."
  ],
  tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'CapCut'],

  // Prices in US dollars
  prices: { reel: 20, motion: 45, youtube: 80, promo: 60, logo: 30 },
  extras: { gfx: 25, grade: 10, cut: 15 },

  // Delivery line printed on the three tickets
  delivery: {
    reel: 'Usually 1 to 2 days',
    motion: 'Usually 2 to 3 days',
    youtube: 'Date agreed before I start'
  },

  // Videos: paste the YouTube link between the quotes after "link".
  // tall: true  = vertical video (Reel / Short)
  // tall: false = wide video
  // A video with an empty link is hidden on the live website.
  videos: [
    // English videos first: most visitors are from abroad.
    // file: the name of a video and picture in this folder (name.mp4 and name.jpg).
    // A YouTube video also works: use link: '...' instead of file.
    { title: 'Health podcast reel',            cat: 'Reel',    file: 'v-podcast',  tall: true },
    { title: 'Roofing company promo',          cat: 'Reel',    file: 'v-roofing',  tall: true },
    { title: 'Business promo reel',            cat: 'Reel',    file: 'v-zovapex',  tall: true },
    { title: 'Same clip, different edit',      cat: 'Reel',    file: 'v-sameclip', tall: true },
    { title: 'Talking head: before and after', cat: 'Reel',    file: 'v-howiedit', tall: true },
    { title: 'Talking head edit',              cat: 'Reel',    file: 'v-talking',  tall: true },
    { title: 'School brand reel (Bangla)',     cat: 'Reel',    file: 'v-edulys',   tall: true },
    { title: 'SaaS promo teaser',              cat: 'Promo',   file: 'v-saas',     tall: false },
    { title: 'Dengue in Bangladesh (Bangla)',  cat: 'YouTube', file: 'v-dengue',   tall: false }
  ]
};
