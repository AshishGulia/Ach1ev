export const SUPABASE_ASSETS = {
  laptopMockup: '/assets/aistudio/laptop-device-with-minimalist-monochrome-background_77478544.png',
  pcViews: {
    cockpit: '/assets/aistudio/IMG_0297_ce6a4d78.webp',
    notes: '/assets/aistudio/IMG_0298_223d33b8.webp',
    read: '/assets/aistudio/IMG_0299_dc0453d1.webp',
    shelf: '/assets/aistudio/IMG_0301_40feda9f.webp',
    mnemonics: '/assets/aistudio/IMG_0302_cb483944.webp',
    leisure: '/assets/aistudio/IMG_0303_673c4cbd.webp',
    calendar: '/assets/aistudio/IMG_0304_fcfeef70.webp',
    hub: '/assets/aistudio/IMG_0305_61949022.webp',
    themes: '/assets/aistudio/IMG_0306_9e5a3898.webp',
    settings: '/assets/aistudio/IMG_0307_2e733aa7.webp',
  },
  tabViews: {
    sample1: '/assets/aistudio/IMG_0308_6abeeb3a.jpeg',
    sample2: '/assets/aistudio/IMG_0309_272eea90.jpeg',
    sample3: '/assets/aistudio/IMG_0310_2b61712e.jpeg',
  },
  wallpapers: {
    fuji: '/assets/aistudio/wallpaper_1_fuji.webp',
    moon: '/assets/aistudio/wallpaperswide.com-artemis-ii---moon-a-setting-earth-wallpaper-2560x1440_result_70398d70.webp',
    autumn: '/assets/aistudio/wallpaperswide.com-autumn-leaves-against-a-twilight-sky-wallpaper-2560x1440_result_4a72cf04.webp',
    forest: '/assets/aistudio/wallpaperswide.com-coniferous-forest-road-sun-rays-shines-through-trees-wallpaper-2560x1440_result_9e59136e.webp',
    coast: '/assets/aistudio/wallpaperswide.com-le-gouffre-plougrescant-brittany-coast-wallpaper-2560x1440_result_b2864272.webp',
    road: '/assets/aistudio/wallpaperswide.com-scenic-autumn-road-through-aspen-forest-wallpaper-2560x1440_result_85124750.webp',
    canyon: '/assets/aistudio/wallpaperswide.com-cathedral-valley-capitol-reef-national-park-utah-us-wallpaper-2560x1440_result_59b95122.webp',
    milkyway: '/assets/aistudio/wallpaperswide.com-milky-way-galactic-core-across-the-night-sky-wallpaper-2560x1440_result_6dffa9c5.webp',
  }
};

export const getSupabaseImageUrl = (path: string) => {
  return `/assets/aistudio/${path}`;
};
