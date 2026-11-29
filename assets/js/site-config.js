window.MOJO_CONFIG = {
  brand: 'Mojo Marz',
  contactEmail: 'contact@mojomarz.com',

  shopOpen: false,
  shopUrl: '#',

  // 'custom'   = native Mojo Marz YouTube-powered gallery
  // 'elfsight' = original Elfsight widget
  // 'both'     = show both for A/B testing
  videoMode: 'custom',

  youtube: {
    handle: '@MojoMarz8',
    dataUrl: 'assets/data/youtube.json',

    // Display labels. The data sources underneath are YouTube's Videos and Shorts tabs.
    dunkLabel: '🏀 Dunk Videos',
    trainingLabel: '💪 Training Videos'
  },

  elfsight: {
    enabled: true,
    widgetId: '9f028876-76eb-43d6-8099-6cf72b3633a8',
    fallbackToCustom: true,
    fallbackDelayMs: 4500
  },

  socials: {
    instagram: 'https://www.instagram.com/mojomarz.fitness/',
    tiktok: 'https://www.tiktok.com/@mojomarz',
    youtube: 'https://www.youtube.com/@MojoMarz8',
    facebook: 'https://www.facebook.com/mojomarz'
  },

  assets: {
    storeSmallJpg: 'assets/images/store-small.jpg',
    edtr: 'assets/images/store-welcome-alt.png',
    storeSmallPng: 'assets/images/store-small.png',
    fullCollection: 'assets/images/full-collection.png',
    deepSpace: 'assets/images/deep-space.jpg',
    storeWide: 'assets/images/store-wide.jpg'
  }
};
