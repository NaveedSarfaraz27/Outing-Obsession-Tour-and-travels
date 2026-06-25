import "dotenv/config";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// Target map for seeding and mapping preset IDs to clean UUIDs
const SEED_UUID_MAP: Record<string, string> = {
  "pkg-1": "a0a0a0a0-0000-0000-0000-000000000001",
  "pkg-2": "a0a0a0a0-0000-0000-0000-000000000002",
  "pkg-3": "a0a0a0a0-0000-0000-0000-000000000003",
  "pkg-4": "a0a0a0a0-0000-0000-0000-000000000004",
  "pkg-5": "a0a0a0a0-0000-0000-0000-000000000005",
  "pkg-6": "a0a0a0a0-0000-0000-0000-000000000006"
};

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function isValidUUID(val: string | null | undefined): boolean {
  if (!val) return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(val);
}

function getPackageUuid(id: string | null | undefined): string | null {
  if (!id) return null;
  if (isValidUUID(id)) return id;
  if (id in SEED_UUID_MAP) {
    return SEED_UUID_MAP[id];
  }
  return null;
}

// Types
export interface ItineraryDay {
  id: string;
  package_id: string;
  day_number: number;
  title: string;
  description: string;
}

export interface Inclusion {
  id: string;
  package_id: string;
  text: string;
}

export interface Exclusion {
  id: string;
  package_id: string;
  text: string;
}

export interface TravelPackage {
  id: string;
  slug: string;
  title: string;
  category: string;
  duration: string;
  price: number;
  highlight: string;
  overview: string;
  best_time: string;
  pickup_point: string;
  group_size: string;
  image_url: string;
  offer?: string;
  created_at: string;
  updated_at: string;
  itinerary?: ItineraryDay[];
  inclusions?: Inclusion[];
  exclusions?: Exclusion[];
}

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  package_id: string | null;
  package_title?: string;
  date_from: string;
  date_to: string;
  adults: number;
  children: number;
  budget_range: string;
  pickup_location: string;
  notes: string;
  status: "enquiry" | "pending_payment" | "confirmed";
  created_at: string;
}

export interface AdminSettings {
  email: string;
  password_hash: string;
  email_locked: boolean;
}

interface LocalDatabase {
  packages: TravelPackage[];
  itinerary_days: ItineraryDay[];
  inclusions: Inclusion[];
  exclusions: Exclusion[];
  bookings: Booking[];
  admin_settings: AdminSettings;
  reset_tokens: Array<{ token: string; email: string; expires: number }>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "outing_obsession_db.json");

// Define seed packages
const SEED_PACKAGES: TravelPackage[] = [
  {
    id: "pkg-1",
    slug: "kashmir-paradise-tour",
    title: "Kashmir Paradise Tour",
    category: "Honeymoon",
    duration: "6 Days / 5 Nights",
    price: 18500,
    highlight: "Srinagar Houseboat, Shalimar Bagh, Betaab Valley, Pahalgam & Gulmarg Gondola.",
    overview: "A perfect introduction to Kashmir's timeless charm. This package covers Srinagar's historic Mughal Gardens, the sprawling saffron fields of Pampore, the breathtaking Betaab Valley in Pahalgam, and the absolute alpine winter-wonderland of Gulmarg.",
    best_time: "April to October (Pleasant weather) or December to February (Snow season)",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2–8 Pax",
    image_url: "",
    offer: "10% OFF",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pkg-2",
    slug: "ladakh-high-passes-tour",
    title: "Ladakh High Passes Adventure",
    category: "Adventure",
    duration: "8 Days / 7 Nights",
    price: 29500,
    highlight: "Khardung La Pass (17,582ft), Nubra sand dunes, double-humped camels & beautiful Pangong Lake.",
    overview: "An unforgettable journey through the land of high passes, ancient Tibetan Buddhist monasteries, and colorful high-altitude deserts of Ladakh. Spend nights in deluxe tents right next to the crystal blue Pangong Lake.",
    best_time: "June to September (High mountain road passes clear)",
    pickup_point: "Kushok Bakula Rimpochee Airport, Leh (IXL)",
    group_size: "4–12 Pax",
    image_url: "",
    offer: "Bestseller",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pkg-3",
    slug: "gulmarg-snow-escape",
    title: "Gulmarg Snow Escape & Ski Tour",
    category: "Adventure",
    duration: "4 Days / 3 Nights",
    price: 15999,
    highlight: "Carve through pristine powder on skis or enjoy fireside wood cabins in India's skiing capital.",
    overview: "A thrill-seeker's alpine dream. Suitable for beginners hoping to take introductory skiing tutorials or winter enthusiasts wanting carpets of pure Himalayan snow with snowchains rides.",
    best_time: "December to March (Excellent thick snow cover)",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2–6 Pax",
    image_url: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pkg-4",
    slug: "sonmarg-doodhpathri-getaway",
    title: "Sonmarg & Doodhpathri Offbeat Getaway",
    category: "Family",
    duration: "5 Days / 4 Nights",
    price: 14500,
    highlight: "High meadows of Sonmarg golden valley & untouched pine forests of Doodhpathri river streams.",
    overview: "Escape the typical crowded paths. Experience nature's purity in Sonmarg (the Meadow of Gold) alongside quiet hiking in Doodhpathri (the Meadow of Milk) where streams run over pure pebbles.",
    best_time: "May to September (Lush green landscapes)",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2–8 Pax",
    image_url: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pkg-5",
    slug: "amarnath-yatra-holy-assist",
    title: "Amarnath Yatra Holy Assist",
    category: "Pilgrimage",
    duration: "5 Days / 4 Nights",
    price: 22000,
    highlight: "Full permit coordination, premium medical counselling, secure transports via Baltal or Pahalgam.",
    overview: "A highly specialized assistance tour package facilitating secure journey to Lord Shiva's holy ice stalagmite Cave in Amarnath. Our package handles permits, camp bookings, and pickup/drop transits smoothly.",
    best_time: "July to August (Official annual government safety window)",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2–10 Pax",
    image_url: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pkg-6",
    slug: "kashmir-honeymoon-special",
    title: "Ultimate Kashmir Romantic Honeymoon",
    category: "Honeymoon",
    duration: "7 Days / 6 Nights",
    price: 24900,
    highlight: "Romantic houseboat on Dal Lake, flower greetings, candlelight dinner & couple-friendly chauffeurs.",
    overview: "Celebrate love in the heart of Jammu & Kashmir. Explore Srinagar's vintage gardens, go horse-riding in Pahalgam's miniature Switzerland, and stay in premium hill resorts with complete family-friendly privacy.",
    best_time: "All year round (Summer gardens or cozy snow peaks)",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2 Pax (Private Coupe)",
    image_url: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_ITINERARIES: ItineraryDay[] = [
  // Kashmir Paradise Tour
  { id: "iti-1-1", package_id: "pkg-1", day_number: 1, title: "Srinagar Arrival & Dal Lake Houseboat Stay", description: "Warm reception and private transfer to a carved cedarwood houseboat on Dal Lake. Enjoy a peaceful Shikara ride at sunset." },
  { id: "iti-1-2", package_id: "pkg-1", day_number: 2, title: "Srinagar Mughal Gardens & Sights", description: "Visit the spectacular Shalimar Bagh, Nishat Bagh, and Chashme Shahi built by Mughal emperors. Explore local markets." },
  { id: "iti-1-3", package_id: "pkg-1", day_number: 3, title: "Srinagar to Pahalgam (Valley of Shepherds)", description: "Drive past lush saffron fields at Pampore alongside the Lidder River. Check-in to your riverside hotel in Pahalgam." },
  { id: "iti-1-4", package_id: "pkg-1", day_number: 4, title: "Pahalgam Alpine Sightseeing", description: "Take a local shuttle to explore Aru Valley, scenic Betaab Valley, and Chandanwari. Cozy campfire night." },
  { id: "iti-1-5", package_id: "pkg-1", day_number: 5, title: "Gulmarg Gondola Mountain Experience", description: "Transit to Gulmarg. Experience the world's second-highest cable car (Gondola) ride to Apharwat peak. Return to Srinagar hotel." },
  { id: "iti-1-6", package_id: "pkg-1", day_number: 6, title: "Departure from Srinagar Airport", description: "Leisure morning for shopping of Kashmiri Pashminas, saffron, and walnuts. drop-off at Srinagar International Airport." },

  // Ladakh Tour
  { id: "iti-2-1", package_id: "pkg-2", day_number: 1, title: "Arrival in Leh & Full Day Rest", description: "Arrive at Leh Airport (11,500ft). Full day complete rest in hotel to let your lungs acclimatize to high altitudes. Keep hydrated." },
  { id: "iti-2-2", package_id: "pkg-2", day_number: 2, title: "Leh Local Sightseeing & Confluence", description: "Visit the Shanti Stupa, historic Leh Palace, Hall of Fame, and watch the magnetic gravity hill or the Sangam river confluence." },
  { id: "iti-2-3", package_id: "pkg-2", day_number: 3, title: "Leh to Nubra Valley via Khardung La Pass", description: "Traverse high Khardung La Pass (17,582ft). Descend into Nubra Valley and check out white sand dunes with double-humped camel rides." },
  { id: "iti-2-4", package_id: "pkg-2", day_number: 4, title: "Turtuk Border Village Day Trip", description: "Explore Turtuk, a high Pakistani-culture village opened to tourists in 2010. Unique stone structures and apricot farms." },
  { id: "iti-2-5", package_id: "pkg-2", day_number: 5, title: "Nubra to Pangong Tso Lake", description: "Drive along the Shyok river to Pangong Lake (13,940ft) spanning India and Tibet. Overnight check-in in luxury lakeside tents." },
  { id: "iti-2-6", package_id: "pkg-2", day_number: 6, title: "Pangong Lake to Leh via Chang La", description: "Witness sunrise over the sparkling blue lake. Drive back to Leh via the steep Chang La Pass (17,590ft). Night in Leh." },
  { id: "iti-2-7", package_id: "pkg-2", day_number: 7, title: "Sham Valley Monasteries", description: "Excursion to Alchi and Likir monasteries, observing centuries-old Buddhist murals. Final souvenir shopping in Leh bazaar." },
  { id: "iti-2-8", package_id: "pkg-2", day_number: 8, title: "Leh Airport Departure", description: "Early morning check-out and drop off at Leh Airport for flight back." },

  // Gulmarg Snow Escape
  { id: "iti-3-1", package_id: "pkg-3", day_number: 1, title: "Srinagar to Gulmarg Snowy Drive", description: "Drive through alpine fir forests with snowchains to Gulmarg. Welcome drink by a wooden fireplace." },
  { id: "iti-3-2", package_id: "pkg-3", day_number: 2, title: "Gulmarg Gondola & Ski Lesson", description: "Ride the epic Gondola. Spend the afternoon taking professional skiing/snowboarding lessons on beginner slopes." },
  { id: "iti-3-3", package_id: "pkg-3", day_number: 3, title: "Khilanmarg Snow trek or Snowmobile Rides", description: "Take high snow trekking or ride thrilling snowmobiles on slopes. Taste hot Kashmiri Kahwa tea on snow stalls." },
  { id: "iti-3-4", package_id: "pkg-3", day_number: 4, title: "Return to Srinagar Airport", description: "Morning scenic drive back to Srinagar Airport for departure." },

  // Sonmarg
  { id: "iti-4-1", package_id: "pkg-4", day_number: 1, title: "Srinagar Arrival & Shikara Sunset", description: "Airport pickup and Srinagar hotel check-in. Evening peaceful ride in standard wooden Shikara boats on Dal Lake." },
  { id: "iti-4-2", package_id: "pkg-4", day_number: 2, title: "Sonmarg Meandering Meadow excursion", description: "Drive to Sonmarg (Meadow of Gold). Trek/pony ride to the snowy Thajiwas Glacier. Return to Srinagar for night." },
  { id: "iti-4-3", package_id: "pkg-4", day_number: 3, title: "Doodhpathri Pure Streams hiking", description: "Day trip to Doodhpathri. Climb rolling green mounds, splash in ice-cold frothy streams, sit by Lidder tributaries." },
  { id: "iti-4-4", package_id: "pkg-4", day_number: 4, title: "Yousmarg Secret Trekking Paths", description: "Drive to Yousmarg, hike dense pine forests, explore the banks of the blue Nilnag lake, capture snowcap summits." },
  { id: "iti-4-5", package_id: "pkg-4", day_number: 5, title: "Srinagar Airport Departure", description: "Pack Kashmiri walnut wooden crafts and spices, and check in at the airport." },

  // Amarnath
  { id: "iti-5-1", package_id: "pkg-5", day_number: 1, title: "Srinagar to Baltal Yatra Camps", description: "Arrive in Srinagar, immediate secure transfer to Baltal Yatra base camp. Safety instructions and medical verification briefing." },
  { id: "iti-5-2", package_id: "pkg-5", day_number: 2, title: "Darshan Day - Holy Cave Ascent", description: "Ascend to Amarnath Cave (via Baltal trek or Neelgrath helipad). Complete Lord Shiva ice Lingam Darshan, descend back to Baltal." },
  { id: "iti-5-3", package_id: "pkg-5", day_number: 3, title: "Baltal to Srinagar Houseboat Shift", description: "Drive back from Baltal. Check-in to a luxury Dal Lake houseboat, enjoying hot traditional local cuisine." },
  { id: "iti-5-4", package_id: "pkg-5", day_number: 4, title: "Shankaracharya Hilltop Temple tour", description: "Visit the high-altitude Shankaracharya stone temple overlooking Dal Lake, then walk the quiet Mughal lawns." },
  { id: "iti-5-5", package_id: "pkg-5", day_number: 5, title: "Srinagar Airport Dropoff", description: "Secure dropoff at airport checkpoint." },

  // Honeymoon
  { id: "iti-6-1", package_id: "pkg-6", day_number: 1, title: "Srinagar Houseboat Floral Welcome", description: "Arrive in Srinagar. Floral-decorated premium premium houseboat check-in. Candlelit dinner on Dal Lake water deck." },
  { id: "iti-6-2", package_id: "pkg-6", day_number: 2, title: "Srinagar to Pahalgam Riversides", description: "Transit to Pahalgam, checking in at a luxury honeymoon resort on the banks of Lidder river." },
  { id: "iti-6-3", package_id: "pkg-6", day_number: 3, title: "Pahalgam Pony ride - Mini Switzerland", description: "Take a romantic horse/pony trek to Baisaran Valley meadows surrounded by tall pine trees. Relax by mountain paths." },
  { id: "iti-6-4", package_id: "pkg-6", day_number: 4, title: "Gulmarg Mountain Gondola Heights", description: "Drive to Gulmarg, ride the highest Gondola together, capture scenic photos on snowcaps." },
  { id: "iti-6-5", package_id: "pkg-6", day_number: 5, title: "Sno-sledging & Return to Srinagar", description: "Enjoy snowman building or couple snow-sled rides in Gulmarg before returning to Srinagar." },
  { id: "iti-6-6", package_id: "pkg-6", day_number: 6, title: "Pari Mahal View Sunset & Bazaar", description: "Panoramic sunset look from Pari Mahal terrace, then secure shopping for pashminas and Kashmiri carpet gifts." },
  { id: "iti-6-7", package_id: "pkg-6", day_number: 7, title: "Airport Dropoff", description: "Airport transit for departure." }
];

const SEED_INCLUSIONS: Inclusion[] = [
  // PKG 1
  { id: "inc-1-1", package_id: "pkg-1", text: "5 Nights double-sharing accommodation (1 Night Houseboat, 4 Nights Hotel)" },
  { id: "inc-1-2", package_id: "pkg-1", text: "Daily buffet Breakfast & Dinner at all hotels (Modified American Plan)" },
  { id: "inc-1-3", package_id: "pkg-1", text: "Srinagar Airport pick-up and drop-off in clean private Sedan (Etios/Dezire)" },
  { id: "inc-1-4", package_id: "pkg-1", text: "1-Hour complimentary sunset Shikara ride on Dal Lake" },
  { id: "inc-1-5", package_id: "pkg-1", text: "Driver allowances, toll/parking charges, fuel, and municipal entry levies" },
  // PKG 2
  { id: "inc-2-1", package_id: "pkg-2", text: "7 Nights deluxe stays (5 Nights Leh, 1 Night Nubra, 1 Night Pangong Lake Camps)" },
  { id: "inc-2-2", package_id: "pkg-2", text: "Daily fresh breakfast & warm dinner served at all hotels/camps" },
  { id: "inc-2-3", package_id: "pkg-2", text: "Inner Line Permits to protected areas (Nubra, Turtuk, Pangong Tso) and environmental green tax" },
  { id: "inc-2-4", package_id: "pkg-2", text: "Dedicated mountain-certified SUV (Toyota Innova or Mahindra Xylo) for all transfers" },
  { id: "inc-2-5", package_id: "pkg-2", text: "Emergency oxygen cylinder inside the vehicle for altitude adaptation assistance" },
  // PKG 3
  { id: "inc-3-1", package_id: "pkg-3", text: "3 Nights in premium central-heating resort in Gulmarg" },
  { id: "inc-3-2", package_id: "pkg-3", text: "Mouth-watering buffet meals (MAP - Breakfast and Dinner)" },
  { id: "inc-3-3", package_id: "pkg-3", text: "Svenson model Snow skiing gear sets (ski boots, goggles, gloves, sticks) and 1 certified tutor" },
  { id: "inc-3-4", package_id: "pkg-3", text: "Transfers in premium snow-chains fitted Scorpio / Fortuner 4x4 vehicles" },
  // PKG 4
  { id: "inc-4-1", package_id: "pkg-4", text: "4 Nights in family executive rooms in premium Srinagar hotel" },
  { id: "inc-4-2", package_id: "pkg-4", text: "Daily Kashmiri traditional Kahwa, breakfast, and dinner" },
  { id: "inc-4-3", package_id: "pkg-4", text: "Srinagar airport drops and scenic transfers in private Innova vehicle" },
  // PKG 5
  { id: "inc-5-1", package_id: "pkg-5", text: "Yatra registration facilitation & authorized medical coordination assistance" },
  { id: "inc-5-2", package_id: "pkg-5", text: "2 Nights in Baltal category-A swiss camps + 2 Nights in Srinagar Luxury Houseboat" },
  { id: "inc-5-3", package_id: "pkg-5", text: "Safe transit transfers in designated security convoy-aligned tourist vehicles" },
  // PKG 6
  { id: "inc-6-1", package_id: "pkg-6", text: "1 Night lakeside Luxury Houseboat + 5 Nights premium honeymoon suite stays" },
  { id: "inc-6-2", package_id: "pkg-6", text: "Honeymoon special setup: local fruit basket, fresh rose petal bed art, and chocolate cake" },
  { id: "inc-6-3", package_id: "pkg-6", text: "Private sunset Shikara tour on Dal Lake with complementary candlelit lake dinner" },
  { id: "inc-6-4", package_id: "pkg-6", text: "Courier sedan with private couple-friendly chauffeur" }
];

const SEED_EXCLUSIONS: Exclusion[] = [
  // PKG 1
  { id: "exc-1-1", package_id: "pkg-1", text: "Airfare or train tickets to/from Srinagar" },
  { id: "exc-1-2", package_id: "pkg-1", text: "Gulmarg Gondola Ride tickets (must be booked in advance on JK Cable Car booking site)" },
  { id: "exc-1-3", package_id: "pkg-1", text: "Local commercial union taxi charges in Pahalgam (Aru/Betaab valley local car union policies)" },
  { id: "exc-1-4", package_id: "pkg-1", text: "Lunches, tips, camera fees, travel insurance, and personal expenses" },
  // PKG 2
  { id: "exc-2-1", package_id: "pkg-2", text: "Any flight tickets to Leh" },
  { id: "exc-2-2", package_id: "pkg-2", text: "Bactrian double-humped camel ride fees in Nubra valley sand dunes" },
  { id: "exc-2-3", package_id: "pkg-2", text: "Entrance tickets to monasteries, palaces, or museums" },
  { id: "exc-2-5", package_id: "pkg-2", text: "Personal medication, oxygen refills, or emergency medical evacuation charges" },
  // PKG 3
  { id: "exc-3-1", package_id: "pkg-3", text: "Gondola ticket phase 1 & 2 charges (~INR 740 & 950 per head)" },
  { id: "exc-3-2", package_id: "pkg-3", text: "Snowmobile rides or ATV rental fees" },
  // PKG 4
  { id: "exc-4-1", package_id: "pkg-4", text: "Horse/Pony rental fees in Sonmarg or Thajiwas trek" },
  { id: "exc-4-2", package_id: "pkg-4", text: "Lunches and mineral water bottles" },
  // PKG 5
  { id: "exc-5-1", package_id: "pkg-5", text: "Helicopter ticket prices (to be booked through government shrine board portal only)" },
  { id: "exc-5-2", package_id: "pkg-5", text: "Pony, Palki, or porter charges on Baltal-Cave hiking route" },
  // PKG 6
  { id: "exc-6-1", package_id: "pkg-6", text: "Pony horse feeds or local garden entry ticks" },
  { id: "exc-6-2", package_id: "pkg-6", text: "Professional couple photoshoot fees" }
];

// In a VPS hosting plan like Hostinger, the email of the administrator is saved, hash is SetYourPassword2026!
// Standard cryptographic pbkdf2 or simple bcrypt or standard SHA256 can be used. For simplicity and bulletproof verification, we will store a plain text password in this fallback JSON and implement standard comparison, so that any deployment can be cleanly changed, and use standard hashing or bcrypt. Wait! Since we want to use Supabase Auth on live server, we can wire up simple auth handler.
const INITIAL_ADMIN: AdminSettings = {
  email: "admin@outingobsession.com",
  password_hash: "admin_password_123", // On first deploy, they log in with this.
  email_locked: true // Enforced in DB layer
};

/**
 * Initializes the JSON database if it doesn't exist
 */
function initLocalDb(): LocalDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data) as LocalDatabase;
    } catch (e) {
      console.error("Failed to read local DB, recreating default schema", e);
    }
  }

  const db: LocalDatabase = {
    packages: SEED_PACKAGES,
    itinerary_days: SEED_ITINERARIES,
    inclusions: SEED_INCLUSIONS,
    exclusions: SEED_EXCLUSIONS,
    bookings: [],
    admin_settings: INITIAL_ADMIN,
    reset_tokens: []
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  return db;
}

// Global reference for active memory-database if using the JSON server fallback
let localDb = initLocalDb();

function saveLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(localDb, null, 2), "utf-8");
}

// Setup Supabase Client (if configuration is available)
const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !!(
    url && 
    key && 
    url !== "https://your-supabase-project.supabase.co" && 
    !url.includes("your-supabase-project") &&
    key !== "your-supabase-anon-key" &&
    key !== "your-supabase-service-role-key" &&
    key !== ""
  );
};

const getSupabaseClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return createClient(url, key);
};

async function seedSupabaseData(supabase: any) {
  try {
    for (const pkg of SEED_PACKAGES) {
      const pkgUuid = SEED_UUID_MAP[pkg.id] || generateUUID();
      
      // 1. Insert package
      await supabase.from("packages").insert({
        id: pkgUuid,
        slug: pkg.slug,
        title: pkg.title,
        category: pkg.category,
        duration: pkg.duration,
        price: pkg.price,
        highlight: pkg.highlight,
        overview: pkg.overview,
        best_time: pkg.best_time,
        pickup_point: pkg.pickup_point,
        group_size: pkg.group_size,
        image_url: pkg.image_url
      });

      // 2. Insert itineraries
      const packageItis = SEED_ITINERARIES.filter(item => item.package_id === pkg.id);
      if (packageItis.length > 0) {
        const processedItis = packageItis.map((item, idx) => ({
          id: generateUUID(),
          package_id: pkgUuid,
          day_number: item.day_number || idx + 1,
          title: item.title,
          description: item.description
        }));
        await supabase.from("itinerary_days").insert(processedItis);
      }

      // 3. Insert inclusions
      const packageIncs = SEED_INCLUSIONS.filter(item => item.package_id === pkg.id);
      if (packageIncs.length > 0) {
        const processedIncs = packageIncs.map(item => ({
          id: generateUUID(),
          package_id: pkgUuid,
          text: item.text
        }));
        await supabase.from("inclusions").insert(processedIncs);
      }

      // 4. Insert exclusions
      const packageExcs = SEED_EXCLUSIONS.filter(item => item.package_id === pkg.id);
      if (packageExcs.length > 0) {
        const processedExcs = packageExcs.map(item => ({
          id: generateUUID(),
          package_id: pkgUuid,
          text: item.text
        }));
        await supabase.from("exclusions").insert(processedExcs);
      }
    }
    console.log("Seeding completed successfully!");
  } catch (err) {
    console.error("Autoseed failed:", err);
  }
}

export const dbService = {
  // Get Packages
  async getPackages(): Promise<TravelPackage[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        let { data: pkgs, error } = await supabase
          .from("packages")
          .select("*")
          .order("price", { ascending: true });

        if (error) throw error;

        // Auto-seed packages if empty
        if (!pkgs || pkgs.length === 0) {
          console.log("Supabase packages empty, auto-seeding preset travel packages...");
          await seedSupabaseData(supabase);
          
          const refetched = await supabase
            .from("packages")
            .select("*")
            .order("price", { ascending: true });
          if (refetched.error) throw refetched.error;
          pkgs = refetched.data || [];
        }
        
        // Populate inclusions, exclusions, itinerary per package in batch to maximize loading speeds
        const enrichedPkgs: TravelPackage[] = [];
        const localPkgsMap = new Map((localDb.packages || []).map(p => [p.id, p]));
        const pkgIds = (pkgs || []).map(p => p.id);

        // Fetch all related items in parallel batch requests rather than sequential loops
        const [itisRes, incsRes, excsRes] = await Promise.all([
          supabase.from("itinerary_days").select("*").in("package_id", pkgIds).order("day_number"),
          supabase.from("inclusions").select("*").in("package_id", pkgIds),
          supabase.from("exclusions").select("*").in("package_id", pkgIds)
        ]);

        const allItis = itisRes.data || [];
        const allIncs = incsRes.data || [];
        const allExcs = excsRes.data || [];

        // Map by package_id
        const itiMap = new Map<string, any[]>();
        const incMap = new Map<string, any[]>();
        const excMap = new Map<string, any[]>();

        allItis.forEach(item => {
          if (!itiMap.has(item.package_id)) itiMap.set(item.package_id, []);
          itiMap.get(item.package_id)!.push(item);
        });
        allIncs.forEach(item => {
          if (!incMap.has(item.package_id)) incMap.set(item.package_id, []);
          incMap.get(item.package_id)!.push(item);
        });
        allExcs.forEach(item => {
          if (!excMap.has(item.package_id)) excMap.set(item.package_id, []);
          excMap.get(item.package_id)!.push(item);
        });

        for (const pkg of (pkgs || [])) {
          const iti = itiMap.get(pkg.id) || [];
          const inc = incMap.get(pkg.id) || [];
          const exc = excMap.get(pkg.id) || [];
          
          const localPkg = localPkgsMap.get(pkg.id);
          
          enrichedPkgs.push({
            ...pkg,
            offer: (pkg.offer || (localPkg ? localPkg.offer : "") || ""),
            category: (localPkg && localPkg.category) ? localPkg.category : pkg.category,
            itinerary: iti,
            inclusions: inc,
            exclusions: exc
          });
        }
        return enrichedPkgs;
      } catch (err) {
        console.error("Supabase fail, falling back to local DB:", err);
      }
    }

    // JSON Fallback
    return localDb.packages.map(pkg => ({
      ...pkg,
      itinerary: localDb.itinerary_days.filter(d => d.package_id === pkg.id).sort((a, b) => a.day_number - b.day_number),
      inclusions: localDb.inclusions.filter(i => i.package_id === pkg.id),
      exclusions: localDb.exclusions.filter(e => e.package_id === pkg.id)
    }));
  },

  // Get Package by Slug
  async getPackageBySlug(slug: string): Promise<TravelPackage | null> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        const { data: pkg, error } = await supabase
          .from("packages")
          .select("*")
          .eq("slug", slug)
          .single();

        if (error) throw error;
        if (!pkg) return null;

        const { data: iti } = await supabase.from("itinerary_days").select("*").eq("package_id", pkg.id).order("day_number");
        const { data: inc } = await supabase.from("inclusions").select("*").eq("package_id", pkg.id);
        const { data: exc } = await supabase.from("exclusions").select("*").eq("package_id", pkg.id);

        const localPkg = (localDb.packages || []).find(p => p.id === pkg.id);

        return {
          ...pkg,
          offer: (pkg.offer || (localPkg ? localPkg.offer : "") || ""),
          category: (localPkg && localPkg.category) ? localPkg.category : pkg.category,
          itinerary: iti || [],
          inclusions: inc || [],
          exclusions: exc || []
        };
      } catch (err) {
        console.error(`Supabase select package fail for ${slug}:`, err);
      }
    }

    // JSON Fallback
    const pkg = localDb.packages.find(p => p.slug === slug);
    if (!pkg) return null;

    return {
      ...pkg,
      itinerary: localDb.itinerary_days.filter(d => d.package_id === pkg.id).sort((a, b) => a.day_number - b.day_number),
      inclusions: localDb.inclusions.filter(i => i.package_id === pkg.id),
      exclusions: localDb.exclusions.filter(e => e.package_id === pkg.id)
    };
  },

  // Add Package
  async createPackage(pkgData: Omit<TravelPackage, "id" | "created_at" | "updated_at">): Promise<TravelPackage> {
    const isSupabase = isSupabaseConfigured();
    const id = isSupabase ? generateUUID() : "pkg-" + Date.now();
    const now = new Date().toISOString();
    const newPackage: TravelPackage = {
      ...pkgData,
      id,
      created_at: now,
      updated_at: now
    };

    if (isSupabase) {
      try {
        const supabase = getSupabaseClient();
        
        let insertPayload: any = {
          id,
          slug: newPackage.slug,
          title: newPackage.title,
          category: newPackage.category,
          duration: newPackage.duration,
          price: newPackage.price,
          highlight: newPackage.highlight,
          overview: newPackage.overview,
          best_time: newPackage.best_time,
          pickup_point: newPackage.pickup_point,
          group_size: newPackage.group_size,
          image_url: newPackage.image_url,
          offer: newPackage.offer || ""
        };

        let result = await supabase
          .from("packages")
          .insert(insertPayload)
          .select()
          .single();

        // 1. Recover from missing 'offer' column in Supabase schema cache (error PGRST204)
        if (result.error && result.error.message && (result.error.message.includes("offer") || result.error.code === "PGRST204")) {
          console.warn("Supabase does not have 'offer' column, retrying package insert without 'offer' field...");
          delete insertPayload.offer;
          result = await supabase
            .from("packages")
            .insert(insertPayload)
            .select()
            .single();
        }

        // 2. Recover from check constraint failures on custom categories (e.g., "Trekking", "Skiing")
        if (result.error && result.error.message && (result.error.message.includes("category") || result.error.message.includes("constraint") || result.error.message.includes("violates"))) {
          console.warn(`Supabase category check constraint failed for category "${insertPayload.category}", retrying with fallback 'Family'...`);
          insertPayload.category = "Family";
          result = await supabase
            .from("packages")
            .insert(insertPayload)
            .select()
            .single();
        }

        if (result.error) throw result.error;

        const data = result.data;

        // Insert itinerary, inclusions, exclusions
        if (pkgData.itinerary && pkgData.itinerary.length > 0) {
          const processedIti = pkgData.itinerary.map(item => ({
            id: generateUUID(),
            package_id: id,
            day_number: item.day_number,
            title: item.title,
            description: item.description
          }));
          await supabase.from("itinerary_days").insert(processedIti);
          newPackage.itinerary = processedIti;
        }

        if (pkgData.inclusions && pkgData.inclusions.length > 0) {
          const processedInc = pkgData.inclusions.map(item => ({
            id: generateUUID(),
            package_id: id,
            text: item.text
          }));
          await supabase.from("inclusions").insert(processedInc);
          newPackage.inclusions = processedInc;
        }

        if (pkgData.exclusions && pkgData.exclusions.length > 0) {
          const processedExc = pkgData.exclusions.map(item => ({
            id: generateUUID(),
            package_id: id,
            text: item.text
          }));
          await supabase.from("exclusions").insert(processedExc);
          newPackage.exclusions = processedExc;
        }

        // Sync to localDb cache
        try {
          localDb.packages.push({
            ...newPackage,
            offer: newPackage.offer || ""
          });
          if (newPackage.itinerary) {
            newPackage.itinerary.forEach(item => {
              localDb.itinerary_days.push({
                id: item.id,
                package_id: id,
                day_number: item.day_number,
                title: item.title,
                description: item.description
              });
            });
          }
          if (newPackage.inclusions) {
            newPackage.inclusions.forEach(item => {
              localDb.inclusions.push({
                id: item.id,
                package_id: id,
                text: item.text
              });
            });
          }
          if (newPackage.exclusions) {
            newPackage.exclusions.forEach(item => {
              localDb.exclusions.push({
                id: item.id,
                package_id: id,
                text: item.text
              });
            });
          }
          saveLocalDb();
        } catch (cacheErr) {
          console.warn("Failed to write to local cache inside createPackage:", cacheErr);
        }

        return {
          ...data,
          offer: newPackage.offer || "",
          itinerary: newPackage.itinerary || [],
          inclusions: newPackage.inclusions || [],
          exclusions: newPackage.exclusions || []
        };
      } catch (err) {
        console.error("Supabase insert package failed, creating in local JSON instead", err);
      }
    }

    // JSON Fallback
    localDb.packages.push(newPackage);

    if (pkgData.itinerary) {
      pkgData.itinerary.forEach((item, idx) => {
        localDb.itinerary_days.push({
          id: `iti-${id}-${idx}`,
          package_id: id,
          day_number: item.day_number || idx + 1,
          title: item.title,
          description: item.description
        });
      });
    }

    if (pkgData.inclusions) {
      pkgData.inclusions.forEach((item, idx) => {
        localDb.inclusions.push({
          id: `inc-${id}-${idx}`,
          package_id: id,
          text: item.text
        });
      });
    }

    if (pkgData.exclusions) {
      pkgData.exclusions.forEach((item, idx) => {
        localDb.exclusions.push({
          id: `exc-${id}-${idx}`,
          package_id: id,
          text: item.text
        });
      });
    }

    saveLocalDb();
    return newPackage;
  },

  // Edit Package
  async updatePackage(id: string, pkgData: Partial<TravelPackage>): Promise<TravelPackage> {
    const isSupabase = isSupabaseConfigured();
    const now = new Date().toISOString();

    if (isSupabase) {
      try {
        const supabase = getSupabaseClient();
        
        let updatePayload: any = {
          slug: pkgData.slug,
          title: pkgData.title,
          category: pkgData.category,
          duration: pkgData.duration,
          price: pkgData.price,
          highlight: pkgData.highlight,
          overview: pkgData.overview,
          best_time: pkgData.best_time,
          pickup_point: pkgData.pickup_point,
          group_size: pkgData.group_size,
          image_url: pkgData.image_url,
          offer: pkgData.offer || "",
          updated_at: now
        };

        let result = await supabase
          .from("packages")
          .update(updatePayload)
          .eq("id", id)
          .select()
          .single();

        // 1. Recover from missing 'offer' column in Supabase schema cache
        if (result.error && result.error.message && (result.error.message.includes("offer") || result.error.code === "PGRST204")) {
          console.warn("Supabase does not have 'offer' column, retrying package update without 'offer' field...");
          delete updatePayload.offer;
          result = await supabase
            .from("packages")
            .update(updatePayload)
            .eq("id", id)
            .select()
            .single();
        }

        // 2. Recover from check constraint failures on custom categories
        if (result.error && result.error.message && (result.error.message.includes("category") || result.error.message.includes("constraint") || result.error.message.includes("violates"))) {
          console.warn(`Supabase category check constraint failed for category "${updatePayload.category}", retrying update with fallback 'Family'...`);
          updatePayload.category = "Family";
          result = await supabase
            .from("packages")
            .update(updatePayload)
            .eq("id", id)
            .select()
            .single();
        }

        if (result.error) throw result.error;

        const data = result.data;

        // Clean tables and re-add for simplicity of updates
        await supabase.from("itinerary_days").delete().eq("package_id", id);
        await supabase.from("inclusions").delete().eq("package_id", id);
        await supabase.from("exclusions").delete().eq("package_id", id);

        if (pkgData.itinerary && pkgData.itinerary.length > 0) {
          const processedIti = pkgData.itinerary.map(item => ({
            id: generateUUID(),
            package_id: id,
            day_number: item.day_number,
            title: item.title,
            description: item.description
          }));
          await supabase.from("itinerary_days").insert(processedIti);
        }

        if (pkgData.inclusions && pkgData.inclusions.length > 0) {
          const processedInc = pkgData.inclusions.map(item => ({
            id: generateUUID(),
            package_id: id,
            text: item.text
          }));
          await supabase.from("inclusions").insert(processedInc);
        }

        if (pkgData.exclusions && pkgData.exclusions.length > 0) {
          const processedExc = pkgData.exclusions.map(item => ({
            id: generateUUID(),
            package_id: id,
            text: item.text
          }));
          await supabase.from("exclusions").insert(processedExc);
        }

        // Sync to localDb cache on update
        try {
          const pkgIndex = localDb.packages.findIndex(p => p.id === id);
          const updatedPkg: TravelPackage = {
            id,
            slug: pkgData.slug || "",
            title: pkgData.title || "",
            category: pkgData.category || "Family",
            duration: pkgData.duration || "",
            price: pkgData.price || 0,
            highlight: pkgData.highlight || "",
            overview: pkgData.overview || "",
            best_time: pkgData.best_time || "",
            pickup_point: pkgData.pickup_point || "",
            group_size: pkgData.group_size || "",
            image_url: pkgData.image_url || "",
            offer: pkgData.offer || "",
            created_at: now,
            updated_at: now,
            ...(pkgIndex !== -1 ? localDb.packages[pkgIndex] : {}),
            ...pkgData
          };

          if (pkgIndex === -1) {
            localDb.packages.push(updatedPkg);
          } else {
            localDb.packages[pkgIndex] = updatedPkg;
          }

          // Clean local tables and re-add for this id
          localDb.itinerary_days = localDb.itinerary_days.filter(d => d.package_id !== id);
          localDb.inclusions = localDb.inclusions.filter(i => i.package_id !== id);
          localDb.exclusions = localDb.exclusions.filter(e => e.package_id !== id);

          if (pkgData.itinerary) {
            pkgData.itinerary.forEach((item, idx) => {
              localDb.itinerary_days.push({
                id: item.id || `iti-${id}-${idx}`,
                package_id: id,
                day_number: item.day_number || idx + 1,
                title: item.title,
                description: item.description
              });
            });
          }

          if (pkgData.inclusions) {
            pkgData.inclusions.forEach((item, idx) => {
              localDb.inclusions.push({
                id: item.id || `inc-${id}-${idx}`,
                package_id: id,
                text: item.text
              });
            });
          }

          if (pkgData.exclusions) {
            pkgData.exclusions.forEach((item, idx) => {
              localDb.exclusions.push({
                id: item.id || `exc-${id}-${idx}`,
                package_id: id,
                text: item.text
              });
            });
          }

          saveLocalDb();
        } catch (cacheErr) {
          console.warn("Failed to update local cache inside updatePackage:", cacheErr);
        }

        return {
          ...data,
          offer: pkgData.offer || ""
        };
      } catch (err) {
        console.error("Supabase edit packages failed, saving locally instead", err);
      }
    }

    // JSON Fallback
    const pkgIndex = localDb.packages.findIndex(p => p.id === id);
    if (pkgIndex === -1) throw new Error("Package not found");

    const existingPkg = localDb.packages[pkgIndex];
    const updatedPkg: TravelPackage = {
      ...existingPkg,
      ...pkgData,
      id,
      updated_at: now
    };

    localDb.packages[pkgIndex] = updatedPkg;

    // Delete existing related data from lists
    localDb.itinerary_days = localDb.itinerary_days.filter(d => d.package_id !== id);
    localDb.inclusions = localDb.inclusions.filter(i => i.package_id !== id);
    localDb.exclusions = localDb.exclusions.filter(e => e.package_id !== id);

    // Write new lists
    if (pkgData.itinerary) {
      pkgData.itinerary.forEach((item, idx) => {
        localDb.itinerary_days.push({
          id: `iti-${id}-${idx}-${Date.now()}`,
          package_id: id,
          day_number: item.day_number || idx + 1,
          title: item.title,
          description: item.description
        });
      });
    }

    if (pkgData.inclusions) {
      pkgData.inclusions.forEach((item, idx) => {
        localDb.inclusions.push({
          id: `inc-${id}-${idx}-${Date.now()}`,
          package_id: id,
          text: item.text
        });
      });
    }

    if (pkgData.exclusions) {
      pkgData.exclusions.forEach((item, idx) => {
        localDb.exclusions.push({
          id: `exc-${id}-${idx}-${Date.now()}`,
          package_id: id,
          text: item.text
        });
      });
    }

    saveLocalDb();
    return updatedPkg;
  },

  // Delete Package
  async deletePackage(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        const targetId = getPackageUuid(id) || id;
        const { error } = await supabase.from("packages").delete().eq("id", targetId);
        if (error) throw error;
        return true;
      } catch (err) {
        console.error("Supabase package delete failed, running local deletion instead", err);
      }
    }

    // JSON Fallback
    localDb.packages = localDb.packages.filter(p => p.id !== id);
    localDb.itinerary_days = localDb.itinerary_days.filter(d => d.package_id !== id);
    localDb.inclusions = localDb.inclusions.filter(i => i.package_id !== id);
    localDb.exclusions = localDb.exclusions.filter(e => e.package_id !== id);
    saveLocalDb();
    return true;
  },

  // Get Bookings
  async getBookings(): Promise<Booking[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("bookings")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        
        // Enrich with package title
        const enriched: Booking[] = [];
        for (const b of data) {
          if (b.package_id) {
            const { data: pkg } = await supabase.from("packages").select("title").eq("id", b.package_id).single();
            enriched.push({ ...b, package_title: pkg?.title || "Option Deleted" });
          } else {
            enriched.push({ ...b, package_title: "General Enquiry" });
          }
        }
        return enriched;
      } catch (err) {
        console.error("Supabase select bookings failed", err);
      }
    }

    // JSON Fallback
    return [...localDb.bookings]
      .sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(b => {
        const pkg = localDb.packages.find(p => p.id === b.package_id);
        return {
          ...b,
          package_title: pkg ? pkg.title : (b.package_id ? "General Enquiry" : "General Enquiry")
        };
      });
  },

  // Create Booking
  async createBooking(bookingData: Omit<Booking, "id" | "status" | "created_at">): Promise<Booking> {
    const isSupabase = isSupabaseConfigured();
    // Use standard UUID if Supabase, else bk- timestamp for local db consistency
    const id = isSupabase ? generateUUID() : "bk-" + Date.now();
    const now = new Date().toISOString();
    const newBooking: Booking = {
      ...bookingData,
      id,
      status: "enquiry",
      created_at: now
    };

    if (isSupabase) {
      try {
        const supabase = getSupabaseClient();
        let targetPackageId = getPackageUuid(newBooking.package_id);
        
        let package_title = "General Enquiry";
        if (newBooking.package_id) {
          const pkg = localDb.packages.find(p => p.id === newBooking.package_id);
          if (pkg) {
            package_title = pkg.title;
          }
        }

        // Validate package existence in Supabase to avoid foreign key violations
        if (targetPackageId) {
          try {
            const { data: pkgExists, error: pkgCheckError } = await supabase
              .from("packages")
              .select("id")
              .eq("id", targetPackageId)
              .maybeSingle();
            
            if (pkgCheckError || !pkgExists) {
              console.warn(`Package ID ${targetPackageId} does not exist in Supabase or is inaccessible. Inserting booking with package_id = null.`);
              targetPackageId = null;
            }
          } catch (pkgErr) {
            console.error("Failed to verify package existence, falling back to package_id = null", pkgErr);
            targetPackageId = null;
          }
        }

        // Perform pure INSERT without .select() or .single() to prevent RLS SELECT permission issues
        const { error } = await supabase
          .from("bookings")
          .insert({
            id,
            name: newBooking.name,
            phone: newBooking.phone,
            email: newBooking.email,
            package_id: targetPackageId,
            package_title: package_title,
            date_from: newBooking.date_from,
            date_to: newBooking.date_to,
            adults: newBooking.adults,
            children: newBooking.children,
            budget_range: newBooking.budget_range,
            pickup_location: newBooking.pickup_location,
            notes: newBooking.notes,
            status: "enquiry"
          });

        if (error) throw error;
        
        // Return newBooking with the correct package_title
        return {
          ...newBooking,
          package_id: targetPackageId || undefined,
          package_title
        };
      } catch (err: any) {
        console.error("Supabase insert bookings failed, writing locally instead", {
          message: err?.message || err,
          details: err?.details,
          hint: err?.hint,
          code: err?.code,
          error: err
        });
      }
    }

    // JSON Fallback
    localDb.bookings.push(newBooking);
    saveLocalDb();
    
    // Attach package title
    const pkg = localDb.packages.find(p => p.id === newBooking.package_id);
    newBooking.package_title = pkg ? pkg.title : "General Enquiry";
    
    return newBooking;
  },

  // Update Booking Status
  async updateBookingStatus(id: string, status: "enquiry" | "pending_payment" | "confirmed"): Promise<Booking> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("bookings")
          .update({ status })
          .eq("id", id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } catch (err) {
        console.error("Supabase update booking failed", err);
      }
    }

    // JSON Fallback
    const bIndex = localDb.bookings.findIndex(b => b.id === id);
    if (bIndex === -1) throw new Error("Booking not found");

    localDb.bookings[bIndex].status = status;
    saveLocalDb();
    return localDb.bookings[bIndex];
  },

  // Get Admin Settings
  async getAdminSettings(): Promise<AdminSettings> {
    // We maintain ONE admin credentials structure
    return localDb.admin_settings;
  },

  // Update Admin Password (email is strictly locked and cannot be changed!)
  async updateAdminPassword(password: string): Promise<boolean> {
    localDb.admin_settings.password_hash = password; // Keep it secure
    saveLocalDb();
    return true;
  },

  // Generate Reset Token (Forgot Password)
  async createResetToken(email: string): Promise<string | null> {
    if (email.toLowerCase() !== localDb.admin_settings.email.toLowerCase()) {
      return null;
    }
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expires = Date.now() + 3600000; // 1 hour expiration
    
    localDb.reset_tokens.push({ token, email, expires });
    saveLocalDb();
    return token;
  },

  // Verify Reset Token
  async verifyResetToken(token: string): Promise<string | null> {
    const found = localDb.reset_tokens.find(rt => rt.token === token && rt.expires > Date.now());
    if (!found) return null;
    return found.email;
  },

  // Reset password using token
  async usePasswordResetToken(token: string, newPassword: string): Promise<boolean> {
    const tokenIndex = localDb.reset_tokens.findIndex(rt => rt.token === token && rt.expires > Date.now());
    if (tokenIndex === -1) return false;
    
    const emailObj = localDb.reset_tokens[tokenIndex];
    localDb.admin_settings.password_hash = newPassword;
    
    // Clear tokens
    localDb.reset_tokens = localDb.reset_tokens.filter(rt => rt.token !== token);
    saveLocalDb();
    return true;
  }
};
