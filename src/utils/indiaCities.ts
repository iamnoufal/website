export interface IndiaCityPin {
  label: string;
  stateId: string;
  lat: number;
  lng: number;
}

// Calibrated against @svg-maps/india (viewBox: "0 0 612 696")
const MAP_MIN_LNG = 68.18;
const MAP_MAX_LNG = 97.41;
const MAP_WIDTH = 611.9;
const MAP_TOP_LAT = 37.09;
const MAP_BOT_LAT = 8.08;
const MAP_HEIGHT_AT_CAPE = 667.8;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const mercatorY = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + toRad(lat) / 2));

const MERC_TOP = mercatorY(MAP_TOP_LAT);
const MERC_BOT = mercatorY(MAP_BOT_LAT);

/**
 * Projects geographic coordinates (lat, lng) into @svg-maps/india viewBox coordinates.
 */
export function projectIndiaCoords(
  lat: number,
  lng: number,
): { x: number; y: number } {
  const x = ((lng - MAP_MIN_LNG) / (MAP_MAX_LNG - MAP_MIN_LNG)) * MAP_WIDTH;
  const y =
    ((MERC_TOP - mercatorY(lat)) / (MERC_TOP - MERC_BOT)) * MAP_HEIGHT_AT_CAPE;
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
  };
}

const CITY_LOOKUP: Record<string, IndiaCityPin> = {
  // Base camp
  madurai: { label: "Madurai", stateId: "tn", lat: 9.9252, lng: 78.1198 },
  karur: { label: "Karur", stateId: "tn", lat: 10.9601, lng: 78.0766 },

  // Tamil Nadu & Puducherry
  chennai: { label: "Chennai", stateId: "tn", lat: 13.0827, lng: 80.2707 },
  coimbatore: {
    label: "Coimbatore",
    stateId: "tn",
    lat: 11.0168,
    lng: 76.9558,
  },
  ooty: { label: "Ooty", stateId: "tn", lat: 11.4102, lng: 76.695 },
  udhagamandalam: {
    label: "Ooty",
    stateId: "tn",
    lat: 11.4102,
    lng: 76.695,
  },
  kodaikanal: {
    label: "Kodaikanal",
    stateId: "tn",
    lat: 10.2381,
    lng: 77.4892,
  },
  yercaud: { label: "Yercaud", stateId: "tn", lat: 11.7753, lng: 78.2093 },
  trichy: { label: "Trichy", stateId: "tn", lat: 10.7905, lng: 78.7047 },
  tiruchirappalli: {
    label: "Trichy",
    stateId: "tn",
    lat: 10.7905,
    lng: 78.7047,
  },
  vellore: { label: "Vellore", stateId: "tn", lat: 12.9165, lng: 79.1325 },
  salem: { label: "Salem", stateId: "tn", lat: 11.6643, lng: 78.146 },
  rameswaram: { label: "Rameswaram", stateId: "tn", lat: 9.2876, lng: 79.3129 },
  kanyakumari: {
    label: "Kanyakumari",
    stateId: "tn",
    lat: 8.0883,
    lng: 77.5385,
  },
  dhanushkodi: { label: "Dhanushkodi", stateId: "tn", lat: 9.179, lng: 79.418 },
  velankanni: {
    label: "Velankanni",
    stateId: "tn",
    lat: 10.6819,
    lng: 79.8437,
  },
  pondicherry: {
    label: "Pondicherry",
    stateId: "py",
    lat: 11.9416,
    lng: 79.8083,
  },
  puducherry: {
    label: "Puducherry",
    stateId: "py",
    lat: 11.9416,
    lng: 79.8083,
  },
  auroville: { label: "Auroville", stateId: "tn", lat: 12.007, lng: 79.8106 },
  mahabalipuram: {
    label: "Mahabalipuram",
    stateId: "tn",
    lat: 12.6208,
    lng: 80.1945,
  },

  // Kerala
  kollam: { label: "Kollam", stateId: "kl", lat: 8.8932, lng: 76.6141 },
  kochi: { label: "Kochi", stateId: "kl", lat: 9.9312, lng: 76.2673 },
  cochin: { label: "Kochi", stateId: "kl", lat: 9.9312, lng: 76.2673 },
  ernakulam: { label: "Ernakulam", stateId: "kl", lat: 9.9816, lng: 76.2999 },
  thiruvananthapuram: {
    label: "Thiruvananthapuram",
    stateId: "kl",
    lat: 8.5241,
    lng: 76.9366,
  },
  trivandrum: {
    label: "Trivandrum",
    stateId: "kl",
    lat: 8.5241,
    lng: 76.9366,
  },
  varkala: { label: "Varkala", stateId: "kl", lat: 8.7379, lng: 76.7163 },
  alleppey: { label: "Alleppey", stateId: "kl", lat: 9.4981, lng: 76.3388 },
  alappuzha: { label: "Alappuzha", stateId: "kl", lat: 9.4981, lng: 76.3388 },
  munnar: { label: "Munnar", stateId: "kl", lat: 10.0889, lng: 77.0595 },
  wayanad: { label: "Wayanad", stateId: "kl", lat: 11.6854, lng: 76.132 },
  kozhikode: { label: "Kozhikode", stateId: "kl", lat: 11.2588, lng: 75.7804 },
  calicut: { label: "Kozhikode", stateId: "kl", lat: 11.2588, lng: 75.7804 },
  thrissur: { label: "Thrissur", stateId: "kl", lat: 10.5276, lng: 76.2144 },
  palakkad: { label: "Palakkad", stateId: "kl", lat: 10.7867, lng: 76.6548 },
  idukki: { label: "Idukki", stateId: "kl", lat: 9.9189, lng: 77.1025 },
  vagamon: { label: "Vagamon", stateId: "kl", lat: 9.6862, lng: 76.9052 },
  thekkady: { label: "Thekkady", stateId: "kl", lat: 9.6031, lng: 77.1615 },
  vattavada: { label: "Vattavada", stateId: "kl", lat: 10.1806, lng: 77.2664 },
  kannur: { label: "Kannur", stateId: "kl", lat: 11.8745, lng: 75.3704 },
  bekal: { label: "Bekal", stateId: "kl", lat: 12.3924, lng: 75.0323 },

  // Karnataka
  bangalore: { label: "Bangalore", stateId: "ka", lat: 12.9716, lng: 77.5946 },
  banglore: { label: "Bangalore", stateId: "ka", lat: 12.9716, lng: 77.5946 },
  bengaluru: { label: "Bengaluru", stateId: "ka", lat: 12.9716, lng: 77.5946 },
  mysore: { label: "Mysore", stateId: "ka", lat: 12.2958, lng: 76.6394 },
  mysuru: { label: "Mysuru", stateId: "ka", lat: 12.2958, lng: 76.6394 },
  coorg: { label: "Coorg", stateId: "ka", lat: 12.3375, lng: 75.8069 },
  chikmagalur: {
    label: "Chikmagalur",
    stateId: "ka",
    lat: 13.3161,
    lng: 75.772,
  },
  mangalore: { label: "Mangalore", stateId: "ka", lat: 12.9141, lng: 74.856 },
  hampi: { label: "Hampi", stateId: "ka", lat: 15.335, lng: 76.46 },
  gokarna: { label: "Gokarna", stateId: "ka", lat: 14.5479, lng: 74.3188 },
  udupi: { label: "Udupi", stateId: "ka", lat: 13.3409, lng: 74.7421 },

  // Sikkim & Northeast
  sikkim: { label: "Sikkim", stateId: "sk", lat: 27.3314, lng: 88.6138 },
  gangtok: { label: "Gangtok", stateId: "sk", lat: 27.3314, lng: 88.6138 },
  lachung: { label: "Lachung", stateId: "sk", lat: 27.6891, lng: 88.743 },
  lachen: { label: "Lachen", stateId: "sk", lat: 27.7267, lng: 88.5546 },
  pelling: { label: "Pelling", stateId: "sk", lat: 27.3198, lng: 88.2403 },
  nathula: { label: "Nathula", stateId: "sk", lat: 27.3865, lng: 88.8309 },
  darjeeling: { label: "Darjeeling", stateId: "wb", lat: 27.041, lng: 88.2663 },
  siliguri: { label: "Siliguri", stateId: "wb", lat: 26.7271, lng: 88.3953 },
  guwahati: { label: "Guwahati", stateId: "as", lat: 26.1445, lng: 91.7362 },
  shillong: { label: "Shillong", stateId: "ml", lat: 25.5788, lng: 91.8933 },

  // Rest of India
  hyderabad: { label: "Hyderabad", stateId: "tg", lat: 17.385, lng: 78.4867 },
  visakhapatnam: {
    label: "Visakhapatnam",
    stateId: "ap",
    lat: 17.6868,
    lng: 83.2185,
  },
  tirupati: { label: "Tirupati", stateId: "ap", lat: 13.6288, lng: 79.4192 },
  goa: { label: "Goa", stateId: "ga", lat: 15.2993, lng: 74.124 },
  mumbai: { label: "Mumbai", stateId: "mh", lat: 19.076, lng: 72.8777 },
  pune: { label: "Pune", stateId: "mh", lat: 18.5204, lng: 73.8567 },
  lonavala: { label: "Lonavala", stateId: "mh", lat: 18.7557, lng: 73.4091 },
  delhi: { label: "Delhi", stateId: "dl", lat: 28.6139, lng: 77.209 },
  "new delhi": { label: "New Delhi", stateId: "dl", lat: 28.6139, lng: 77.209 },
  jaipur: { label: "Jaipur", stateId: "rj", lat: 26.9124, lng: 75.7873 },
  udaipur: { label: "Udaipur", stateId: "rj", lat: 24.5854, lng: 73.7125 },
  kolkata: { label: "Kolkata", stateId: "wb", lat: 22.5726, lng: 88.3639 },
  manali: { label: "Manali", stateId: "hp", lat: 32.2432, lng: 77.1892 },
  shimla: { label: "Shimla", stateId: "hp", lat: 31.1048, lng: 77.1734 },
  rishikesh: { label: "Rishikesh", stateId: "ut", lat: 30.0869, lng: 78.2676 },
  leh: { label: "Leh", stateId: "jk", lat: 34.1526, lng: 77.5771 },
  ladakh: { label: "Ladakh", stateId: "jk", lat: 34.1526, lng: 77.5771 },
  srinagar: { label: "Srinagar", stateId: "jk", lat: 34.0837, lng: 74.7973 },
};

/**
 * Matches a TravelLog location string (e.g. "Kollam", "Gangtok, Sikkim") or optional coords
 * to SVG map coordinates and stateId.
 */
export function resolveIndiaPin(
  location: string,
  explicitCoords?: { lat: number; lng: number },
): { x: number; y: number; stateId?: string } | null {
  const normalized = location.trim().toLowerCase();
  const matched =
    CITY_LOOKUP[normalized] ||
    Object.entries(CITY_LOOKUP).find(
      ([key]) =>
        normalized.includes(key) ||
        normalized
          .split(/[,/-]/)
          .some((part) => part.trim().toLowerCase() === key),
    )?.[1];

  if (explicitCoords) {
    const projected = projectIndiaCoords(
      explicitCoords.lat,
      explicitCoords.lng,
    );
    return {
      ...projected,
      stateId: matched?.stateId,
    };
  }

  if (!matched) return null;
  const projected = projectIndiaCoords(matched.lat, matched.lng);
  return {
    ...projected,
    stateId: matched.stateId,
  };
}
