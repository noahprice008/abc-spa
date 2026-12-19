/**
 * One place that describes a deployment of this platform.
 *
 * This repo is the public DEMO. Each client build is a remix of it with this file edited:
 * the package, business details, opening hours, currency, payment method, login method,
 * data store and notification channels. The intake form on the demo produces a draft of
 * this file for every new client.
 */

/**
 * Package ids stay "rise" | "climb" | "summit" because the n8n intake workflow, the price-email
 * links and the saved rows use them. Visitors only ever see the display names below:
 * rise = Calm, climb = Glow, summit = Bliss.
 */
export type PackageId = "rise" | "climb" | "summit";
export type DataStore = "browser" | "airtable" | "hosted";
export type PaymentMethod = "none" | "pay-at-spa" | "card-provider" | "paypal" | "local-provider";
export type LoginMethod = "demo" | "email-link" | "password" | "google";

/** Every module that can be switched on or off per client. */
export interface FeatureFlags {
  /** Weekly availability, submission board, deadline, reminders, schedule view. */
  staffScheduling: boolean;
  /** Availability feed and import of existing bookings, for clients with their own booking tool. */
  bookingToolConnection: boolean;
  /** Customer booking wizard, customer dashboard, manager calendar and phone-booking screen. Included in every package, and a client can leave it switched off. */
  bookings: boolean;
  /** Public landing page, treatment menu, about and contact. */
  publicSite: boolean;
  /** AI concierge chat. */
  concierge: boolean;
  /** Rooms and equipment, waitlist, reschedule, advanced reports. */
  advancedOperations: boolean;
  /** Extra languages with right-to-left support. */
  extraLanguages: boolean;
  /** Online payments. */
  payments: boolean;
}

export const PACKAGES: Record<PackageId, { name: string; features: FeatureFlags }> = {
  rise: {
    name: "Calm",
    features: {
      staffScheduling: true,
      bookingToolConnection: true,
      bookings: true,
      publicSite: false,
      concierge: false,
      advancedOperations: false,
      extraLanguages: false,
      payments: false,
    },
  },
  climb: {
    name: "Glow",
    features: {
      staffScheduling: true,
      bookingToolConnection: true,
      bookings: true,
      publicSite: true,
      concierge: false,
      advancedOperations: false,
      extraLanguages: true,
      payments: true,
    },
  },
  summit: {
    name: "Bliss",
    features: {
      staffScheduling: true,
      bookingToolConnection: true,
      bookings: true,
      publicSite: true,
      concierge: true,
      advancedOperations: true,
      extraLanguages: true,
      payments: true,
    },
  },
};

export const appConfig = {
  /** "demo" shows sample data, the banner and the reset button. "client" is a real build. */
  mode: "demo" as "demo" | "client",
  package: "summit" as PackageId,
  businessName: "Aurelle Spa",
  currency: "USD",
  /** Opening hours: appointments start on the hour, from openHour to lastStartHour inclusive. */
  openHour: 9,
  lastStartHour: 17,
  /** One schedule slot is this long. A longer treatment blocks several consecutive slots. */
  slotMinutes: 60,
  /** Share of each completed treatment's price paid to the freelance therapist. */
  payoutPercent: 60,
  /** Therapists must confirm next week by this day and hour (local time). 5 = Friday. */
  submissionDeadline: { weekday: 5, hour: 18 },
  dataStore: "browser" as DataStore,
  login: "demo" as LoginMethod,
  payment: "none" as PaymentMethod,
  features: PACKAGES.summit.features,
};

export const isFeatureOn = (feature: keyof FeatureFlags): boolean => appConfig.features[feature];
