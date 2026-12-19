// ─── Move Types ──────────────────────────────────────────────────────────────
export type MoveType = 'local' | 'long-distance' | 'office' | 'specialty' | 'packing-only';
export type HomeSize = 'studio' | '1br' | '2br' | '3br' | '4br+' | 'office';
export type CrewSize = 2 | 3 | 4;
export type QuoteStatus = 'pending' | 'reviewed' | 'sent' | 'accepted' | 'declined';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type LeadSource = 'contact-form' | 'quote-wizard' | 'phone' | 'referral' | 'popup' | 'callback' | 'quick-form';
export type ServiceCategory = 'residential' | 'commercial' | 'specialty' | 'storage';

// ─── Quote ────────────────────────────────────────────────────────────────────
export interface QuoteInventory {
  // Home profile
  homeSize: HomeSize;
  crewSize: CrewSize;
  bedrooms: number;        // derived from homeSize for legacy use
  bathrooms: number;
  estimatedBoxes: number;
  specialItems: string[];
  // Access
  hasElevator: boolean;
  hasStairs: boolean;
  stairsFlights: number;
  isHighRise: boolean;
  needsCOI: boolean;
  // Extra
  hasGarage: boolean;
  hasStorage: boolean;
}

export interface QuoteAddons {
  packingService: boolean;
  unpackingService: boolean;
  furnitureAssembly: boolean;
  storageMonths: number;
  autoTransport: boolean;
  artHandling: boolean;
  climateControlled: boolean;
}

export type QuoteMode = 'priced' | 'custom' | 'referral';

export interface QuotePricing {
  laborRate: number;       // hourly rate × hours
  truckFee: number;        // truck per day (local) / linehaul (long distance)
  accessFee: number;       // stairs/elevator/high-rise fees
  addonsFee: number;       // packing, specialty, etc.
  travelFee: number;       // unused: local drive time is billed as hours, not a fee
  travelMiles: number;     // estimated driving distance (local moves)
  travelMinutes: number;   // estimated travel time (local moves)
  travelHours?: number;    // billable drive time already inside estimatedHours
  distanceConfirmed?: boolean; // false when a city was not recognised — mileage is a guess
  // legacy fields (kept for admin dashboard compatibility)
  baseRate: number;
  distanceFee: number;
  inventoryFee: number;
  discount: number;
  total: number;
  currency: 'USD';
  // Metadata shown in summary
  estimatedHours: number;
  crewSize: CrewSize;
  isLongDistance: boolean;
  /**
   * Whether this quote carries a price at all. 'priced' is local hourly work;
   * 'custom' is long-distance inside Florida, which a coordinator writes by hand;
   * 'referral' crosses a state line and is refused. For the latter two `total` is
   * 0 and means "not quoted", never "free" - render the mode, not the number.
   */
  quoteMode: QuoteMode;
  /** Why a Florida job went to a hand-written quote: a city the table does not know, or a leg over 50 miles. */
  /** The "from" price for the same inputs: the low end of the usual hours. */
  starting?: { hours: number; total: number };
  customReason?: 'unknown-city' | 'over-distance';
  /**
   * Set when the holiday special priced this quote: $price for the first
   * `hours`, then `extraHours` at the 2-mover rate in 15-minute steps.
   * `discount` holds the difference from the regular rate card.
   */
  holiday?: { price: number; hours: number; extraHours: number; extraFee: number };
}

export interface Quote {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: QuoteStatus;
  moveType: MoveType;
  fromAddress: string;
  fromCity: string;
  fromState: string;
  fromZip: string;
  toAddress: string;
  toCity: string;
  toState: string;
  toZip: string;
  estimatedDistance: number;
  inventory: QuoteInventory;
  addons: QuoteAddons;
  preferredDate: string;
  flexibleDates: boolean;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pricing: QuotePricing;
  adminNotes: string;
  assignedTo: string;
}

export type QuoteDraft = Omit<Quote, 'id' | 'createdAt' | 'updatedAt' | 'pricing' | 'estimatedDistance' | 'status' | 'adminNotes' | 'assignedTo'>;

// ─── Lead ─────────────────────────────────────────────────────────────────────
export interface Lead {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: LeadStatus;
  source: LeadSource;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  moveType?: MoveType;
  moveDate?: string;
  fromCity?: string;
  toCity?: string;
  /** Home size picked on the quick form or the homepage calculator. */
  homeSize?: HomeSize;
  /** Language of the page the lead came from: en, ru or ua. */
  locale?: 'en' | 'ru' | 'ua';
  adminNotes: string;
  followUpDate?: string;
  assignedTo: string;
  quoteId?: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────
export interface ServiceFeature {
  icon: string;
  label: string;
}

export interface Service {
  id: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  category: ServiceCategory;
  name: string;
  tagline: string;
  description: string;
  features: ServiceFeature[];
  startingPrice: number;
  priceUnit: 'per-hour' | 'flat-rate' | 'per-mile' | 'per-month' | 'custom';
  pricingNote?: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AdminSession {
  email: string;
  name: string;
  role: 'admin' | 'manager';
  loginAt: string;
}

// ─── Testimonial (static mock) ────────────────────────────────────────────────
export interface Testimonial {
  id: string;
  name: string;
  city: string;
  quote: string;
  rating: number;
  moveType: string;
}
