export interface ProductVariant {
  id: string;
  label: string;
  weight: string;
  flavour: string;
  price: number;
  egglessAvailable: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  occasions: string[];
  images: string[];
  startingPrice: number;
  sizes: string[];
  weights: string[];
  flavours: string[];
  variants: ProductVariant[];
  egglessAvailable: boolean;
  regularAvailable: boolean;
  preparationHours: number;
  available: boolean;
  published: boolean;
  featured: boolean;
  bestselling: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  order: number;
  visible: boolean;
}

export type CustomisationGroup =
  | 'occasion'
  | 'flavour'
  | 'weight'
  | 'shape'
  | 'colour'
  | 'theme';

export interface CustomisationOption {
  id: string;
  group: CustomisationGroup;
  label: string;
  extraPrice: number;
  available: boolean;
  meta?: string;
}

export interface CustomisationConfig {
  basePricePerKg: number;
  egglessSurcharge: number;
  disclaimerNote: string;
  options: CustomisationOption[];
}

export interface Accessory {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  available: boolean;
  recommended: boolean;
}

export interface CafeItem {
  id: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  dietaryType: 'veg' | 'egg' | 'non-veg';
  variantLabel?: string;
  addOnLabel?: string;
  addOnPrice?: number;
  image: string;
  available: boolean;
  recommended: boolean;
  order: number;
}

export type OrderStatus =
  | 'new_enquiry'
  | 'under_review'
  | 'quotation_provided'
  | 'confirmed'
  | 'in_preparation'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  email?: string;
  occasionDate: string;
  requiredTime: string;
  fulfillmentType: 'pickup' | 'delivery';
  deliveryAddress?: string;
  deliveryArea?: string;
  specialInstructions?: string;
}

export interface CustomCakeSpec {
  occasion: string;
  flavour: string;
  weight: string;
  shape: string;
  colour: string;
  theme: string;
  eggless: boolean;
  inscription: string;
  budget: string;
  requiredDate: string;
  referenceImageUrl?: string;
  instructions: string;
}

export interface OrderCakeSelection {
  branch: 'ready_made' | 'custom';
  productId?: string;
  productName: string;
  image?: string;
  variantLabel?: string;
  weight?: string;
  flavour?: string;
  eggless: boolean;
  quantity: number;
  unitPrice: number;
  customSpec?: CustomCakeSpec;
  quotationPending: boolean;
}

export interface OrderLineItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category?: string;
}

export interface OrderEnquiry {
  id: string;
  enquiryCode: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  customer: OrderCustomerInfo;
  cake: OrderCakeSelection;
  accessories: OrderLineItem[];
  cafeItems: OrderLineItem[];
  offerApplied?: {
    id: string;
    title: string;
    discountAmount: number;
  };
  estimatedSubtotal: number;
  deliveryCharge: number;
  estimatedTotal: number;
  hasQuotationPending: boolean;
  notes?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  enquiryIds: string[];
  lastEnquiryAt: string;
  totalEnquiries: number;
  preferredNotes: string[];
}

export interface BakeWallSubmission {
  id: string;
  customerName: string;
  occasion: string;
  caption: string;
  image: string;
  consentGiven: boolean;
  status: 'pending' | 'approved' | 'rejected';
  featured: boolean;
  createdAt: string;
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  code?: string;
  image: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  applicableProductIds: string[];
  applyToAll: boolean;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface MediaAsset {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  source: 'uploaded' | 'builtin';
  url?: string;
}

export interface Testimonial {
  id: string;
  author: string;
  occasion: string;
  quote: string;
  rating: number;
  sourceLabel: string;
  visible: boolean;
}

export type HomeSectionKey =
  | 'intro'
  | 'featured'
  | 'bestsellers'
  | 'occasions'
  | 'customIntro'
  | 'liveShowcase'
  | 'storytelling'
  | 'testimonials'
  | 'promotions'
  | 'addaholicIntro';

export interface HomeContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage: string;
  heroSecondaryImage: string;
  introHeading: string;
  introBody: string;
  introImage: string;
  customSectionTitle: string;
  customSectionBody: string;
  customSectionImage: string;
  liveShowcaseTitle: string;
  liveShowcaseBody: string;
  liveShowcaseImage: string;
  storytellingTitle: string;
  storytellingQuote: string;
  storytellingBody: string;
  addaholicSectionTitle: string;
  addaholicSectionBody: string;
  addaholicSectionImage: string;
  sectionVisibility: Record<HomeSectionKey, boolean>;
  sectionOrder: HomeSectionKey[];
}

export interface ExperienceContent {
  heroTitle: string;
  heroSubtitle: string;
  brandJourneyTitle: string;
  brandJourneyBody: string;
  founderLabel: string;
  founderName: string;
  founderRole: string;
  founderNote: string;
  founderImage: string;
  craftsmanshipTitle: string;
  craftsmanshipSteps: { title: string; description: string; image: string }[];
  liveBakeryTitle: string;
  liveBakeryBody: string;
  celebrationServices: { title: string; description: string }[];
  galleryImages: { url: string; caption: string }[];
  addaholicTitle: string;
  addaholicBody: string;
  addaholicHighlights: string[];
  addaholicImage: string;
}

export interface CatalogContent {
  pageTitle: string;
  pageSubtitle: string;
  branchATitle: string;
  branchADescription: string;
  branchBTitle: string;
  branchBDescription: string;
  featuredCategoryIds: string[];
}

export interface BakeWallContent {
  pageTitle: string;
  pageSubtitle: string;
  submissionNote: string;
  allowSubmissions: boolean;
}

export interface VisitContent {
  pageTitle: string;
  pageSubtitle: string;
  bakeryImage: string;
  cafeImage: string;
  pickupDetails: string;
  deliveryDetails: string;
}

export interface ReviewsContent {
  sectionTitle: string;
  sectionSubtitle: string;
  demoDisclaimer: string;
  showReviewsPage: boolean;
  showHomeTestimonials: boolean;
}

export interface GlobalContent {
  announcementBanner: string;
  showAnnouncement: boolean;
  footerTagline: string;
  footerNote: string;
  developedBy: string;
}

export interface WebsiteContent {
  home: HomeContent;
  experience: ExperienceContent;
  catalog: CatalogContent;
  bakeWall: BakeWallContent;
  visit: VisitContent;
  reviews: ReviewsContent;
  global: GlobalContent;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  logoUrl: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  storeAddress: string;
  openingHours: string;
  googleMapsLink: string;
  googleReviewLink: string;
  addaholicMenuUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  deliveryAreas: string[];
  baseDeliveryCharge: number;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  seoTitle: string;
  seoDescription: string;
  showDemoPlaceholdersNotice: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
}

export interface DemoAdminSession {
  isAuthenticated: boolean;
  username: string;
  roleLabel: string;
  loggedInAt: string | null;
}

export interface BakeryStoreSchema {
  schemaVersion: number;
  products: Product[];
  categories: Category[];
  customisation: CustomisationConfig;
  accessories: Accessory[];
  cafeItems: CafeItem[];
  orders: OrderEnquiry[];
  bakeWall: BakeWallSubmission[];
  offers: Offer[];
  testimonials: Testimonial[];
  mediaLibrary: MediaAsset[];
  content: WebsiteContent;
  settings: BusinessSettings;
  activityLog: ActivityLogEntry[];
}
