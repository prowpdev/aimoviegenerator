export const STUDIO_ASSETS = {
  lighthouse: '/src/assets/images/movie_last_lighthouse_1798672768728.jpg',
  orbital: '/src/assets/images/movie_orbital_echo_1798672769263.jpg',
  kyoto: '/src/assets/images/movie_kyoto_rain_1798672769504.jpg',
  clockwork: '/src/assets/images/movie_clockwork_valley_1798672770416.jpg',
  express: '/src/assets/images/movie_midnight_express_1798672769601.jpg',
  avatar: '/src/assets/images/avatar_director_1798672770432.jpg',
} as const;

export const GENRE_THUMBNAIL_MAP: Record<string, string> = {
  Action: STUDIO_ASSETS.express,
  Adventure: STUDIO_ASSETS.clockwork,
  Animation: STUDIO_ASSETS.clockwork,
  Comedy: STUDIO_ASSETS.clockwork,
  Documentary: STUDIO_ASSETS.lighthouse,
  Drama: STUDIO_ASSETS.lighthouse,
  Fantasy: STUDIO_ASSETS.clockwork,
  Horror: STUDIO_ASSETS.lighthouse,
  Romance: STUDIO_ASSETS.kyoto,
  'Science Fiction': STUDIO_ASSETS.orbital,
  Thriller: STUDIO_ASSETS.express,
};
