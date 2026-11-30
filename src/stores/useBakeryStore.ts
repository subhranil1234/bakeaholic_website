import { create } from 'zustand';
import type {
  Accessory,
  ActivityLogEntry,
  BakeWallSubmission,
  BakeryStoreSchema,
  BusinessSettings,
  CafeItem,
  Category,
  CustomerRecord,
  CustomisationConfig,
  DemoAdminSession,
  MediaAsset,
  Offer,
  OrderCakeSelection,
  OrderEnquiry,
  OrderStatus,
  Testimonial,
  WebsiteContent,
  Product,
} from '../types/domain';
import { INITIAL_BAKERY_SEED } from '../data/seed';
import {
  defaultAdminSession,
  localBakeryRepository,
  STORAGE_KEY,
} from '../services/repository';
import { clearAllMediaBlobs, deleteMediaBlob, isIdbRef } from '../services/mediaDb';
import { generateEnquiryCode, generateId, slugify } from '../utils/format';

export interface OrderingFlowDraft {
  isOpen: boolean;
  cake: OrderCakeSelection | null;
}

interface BakeryStoreState extends BakeryStoreSchema {
  adminSession: DemoAdminSession;
  orderingDraft: OrderingFlowDraft;
  toastMessage: string | null;

  // Public ordering modal control
  openOrderingFlow: (cake: OrderCakeSelection) => void;
  closeOrderingFlow: () => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // Auth (simulated demo)
  loginDemoAdmin: (username: string) => void;
  logoutDemoAdmin: () => void;

  // Products
  addProduct: (product: Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => Product | null;

  // Categories
  addCategory: (cat: Omit<Category, 'id' | 'slug'>) => Category;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string, fallbackCategoryId?: string) => { ok: boolean; reason?: string };
  reorderCategories: (orderedIds: string[]) => void;

  // Customisation
  updateCustomisationConfig: (patch: Partial<CustomisationConfig>) => void;

  // Accessories
  addAccessory: (item: Omit<Accessory, 'id'>) => void;
  updateAccessory: (id: string, patch: Partial<Accessory>) => void;
  deleteAccessory: (id: string) => void;

  // Addaholic Cafe items
  addCafeItem: (item: Omit<CafeItem, 'id'>) => void;
  updateCafeItem: (id: string, patch: Partial<CafeItem>) => void;
  deleteCafeItem: (id: string) => void;
  reorderCafeItems: (orderedIds: string[]) => void;

  // Orders / Enquiries
  submitOrderEnquiry: (
    enquiry: Omit<OrderEnquiry, 'id' | 'enquiryCode' | 'createdAt' | 'updatedAt' | 'status'>
  ) => OrderEnquiry;
  updateOrderStatus: (id: string, status: OrderStatus, notes?: string) => void;

  // Derived Customer Records
  getDerivedCustomers: () => CustomerRecord[];

  // Bake Wall
  submitBakeWallMemory: (sub: Omit<BakeWallSubmission, 'id' | 'status' | 'featured' | 'createdAt'>) => BakeWallSubmission;
  moderateBakeWall: (id: string, status: 'approved' | 'rejected' | 'pending') => void;
  updateBakeWallItem: (id: string, patch: Partial<BakeWallSubmission>) => void;
  deleteBakeWallItem: (id: string) => void;

  // Offers
  addOffer: (offer: Omit<Offer, 'id'>) => void;
  updateOffer: (id: string, patch: Partial<Offer>) => void;
  deleteOffer: (id: string) => void;

  // Testimonials
  addTestimonial: (t: Omit<Testimonial, 'id'>) => void;
  updateTestimonial: (id: string, patch: Partial<Testimonial>) => void;
  deleteTestimonial: (id: string) => void;

  // Media Library
  addMediaAsset: (asset: MediaAsset) => void;
  replaceMediaAsset: (id: string, patch: Partial<MediaAsset>) => void;
  deleteMediaAsset: (id: string) => Promise<{ ok: boolean; reason?: string }>;

  // Content & Settings
  updateContent: (section: keyof WebsiteContent, patch: Partial<WebsiteContent[keyof WebsiteContent]>) => void;
  updateSettings: (patch: Partial<BusinessSettings>) => void;

  // Reset Demo Data
  resetDemoData: () => Promise<void>;
  syncFromStorage: () => void;
}

function logActivity(log: ActivityLogEntry[], action: string, detail: string): ActivityLogEntry[] {
  const entry: ActivityLogEntry = {
    id: generateId('log'),
    timestamp: new Date().toISOString(),
    action,
    detail,
  };
  return [entry, ...log].slice(0, 40);
}

function persistState(state: BakeryStoreState) {
  const data: BakeryStoreSchema = {
    schemaVersion: state.schemaVersion,
    products: state.products,
    categories: state.categories,
    customisation: state.customisation,
    accessories: state.accessories,
    cafeItems: state.cafeItems,
    orders: state.orders,
    bakeWall: state.bakeWall,
    offers: state.offers,
    testimonials: state.testimonials,
    mediaLibrary: state.mediaLibrary,
    content: state.content,
    settings: state.settings,
    activityLog: state.activityLog,
  };
  localBakeryRepository.saveState(data);
}

const initialData = localBakeryRepository.loadState(INITIAL_BAKERY_SEED);
const initialSession = localBakeryRepository.loadAdminSession();

export const useBakeryStore = create<BakeryStoreState>((set, get) => ({
  ...initialData,
  adminSession: initialSession,
  orderingDraft: { isOpen: false, cake: null },
  toastMessage: null,

  openOrderingFlow: (cake) => set({ orderingDraft: { isOpen: true, cake } }),
  closeOrderingFlow: () => set({ orderingDraft: { isOpen: false, cake: null } }),

  showToast: (msg) => {
    set({ toastMessage: msg });
    window.setTimeout(() => {
      if (get().toastMessage === msg) {
        set({ toastMessage: null });
      }
    }, 3400);
  },
  clearToast: () => set({ toastMessage: null }),

  loginDemoAdmin: (username) => {
    const session: DemoAdminSession = {
      isAuthenticated: true,
      username: username.trim() || 'Bakeaholic Owner (Demo)',
      roleLabel: 'Demonstration Administrator',
      loggedInAt: new Date().toISOString(),
    };
    localBakeryRepository.saveAdminSession(session);
    set((state) => {
      const nextLog = logActivity(state.activityLog, 'Admin Session Started', `Signed in as ${session.username}`);
      const next = { ...state, adminSession: session, activityLog: nextLog };
      persistState(next);
      return { adminSession: session, activityLog: nextLog };
    });
  },

  logoutDemoAdmin: () => {
    localBakeryRepository.clearAdminSession();
    set({ adminSession: defaultAdminSession });
  },

  addProduct: (input) => {
    const now = new Date().toISOString();
    const created: Product = {
      ...input,
      id: generateId('prod'),
      slug: slugify(input.name),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const nextProducts = [created, ...state.products];
      const nextLog = logActivity(state.activityLog, 'Product Added', created.name);
      const next = { ...state, products: nextProducts, activityLog: nextLog };
      persistState(next);
      return { products: nextProducts, activityLog: nextLog };
    });
    return created;
  },

  updateProduct: (id, patch) => {
    set((state) => {
      const nextProducts = state.products.map((p) =>
        p.id === id
          ? {
              ...p,
              ...patch,
              slug: patch.name ? slugify(patch.name) : p.slug,
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      const updated = nextProducts.find((p) => p.id === id);
      const nextLog = logActivity(
        state.activityLog,
        'Product Updated',
        updated ? updated.name : id
      );
      const next = { ...state, products: nextProducts, activityLog: nextLog };
      persistState(next);
      return { products: nextProducts, activityLog: nextLog };
    });
  },

  deleteProduct: (id) => {
    set((state) => {
      const target = state.products.find((p) => p.id === id);
      const nextProducts = state.products.filter((p) => p.id !== id);
      const nextLog = logActivity(state.activityLog, 'Product Deleted', target?.name ?? id);
      const next = { ...state, products: nextProducts, activityLog: nextLog };
      persistState(next);
      return { products: nextProducts, activityLog: nextLog };
    });
  },

  duplicateProduct: (id) => {
    const source = get().products.find((p) => p.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: Product = {
      ...source,
      id: generateId('prod'),
      name: `${source.name} (Copy)`,
      slug: `${source.slug}-copy-${Date.now().toString(36).slice(-3)}`,
      variants: source.variants.map((v) => ({ ...v, id: generateId('var') })),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const nextProducts = [copy, ...state.products];
      const nextLog = logActivity(state.activityLog, 'Product Duplicated', copy.name);
      const next = { ...state, products: nextProducts, activityLog: nextLog };
      persistState(next);
      return { products: nextProducts, activityLog: nextLog };
    });
    return copy;
  },

  addCategory: (input) => {
    const created: Category = {
      ...input,
      id: generateId('cat'),
      slug: slugify(input.name),
    };
    set((state) => {
      const nextCategories = [...state.categories, created];
      const nextLog = logActivity(state.activityLog, 'Category Created', created.name);
      const next = { ...state, categories: nextCategories, activityLog: nextLog };
      persistState(next);
      return { categories: nextCategories, activityLog: nextLog };
    });
    return created;
  },

  updateCategory: (id, patch) => {
    set((state) => {
      const nextCategories = state.categories.map((c) =>
        c.id === id ? { ...c, ...patch, slug: patch.name ? slugify(patch.name) : c.slug } : c
      );
      const nextLog = logActivity(state.activityLog, 'Category Updated', patch.name ?? id);
      const next = { ...state, categories: nextCategories, activityLog: nextLog };
      persistState(next);
      return { categories: nextCategories, activityLog: nextLog };
    });
  },

  deleteCategory: (id, fallbackCategoryId) => {
    const state = get();
    const assignedProducts = state.products.filter((p) => p.categoryId === id);
    if (assignedProducts.length > 0 && !fallbackCategoryId) {
      return {
        ok: false,
        reason: `${assignedProducts.length} product(s) are assigned to this category. Reassign them first or select a fallback category.`,
      };
    }
    const target = state.categories.find((c) => c.id === id);
    set((s) => {
      const nextProducts = fallbackCategoryId
        ? s.products.map((p) => (p.categoryId === id ? { ...p, categoryId: fallbackCategoryId } : p))
        : s.products;
      const nextCategories = s.categories
        .filter((c) => c.id !== id)
        .map((c, idx) => ({ ...c, order: idx + 1 }));
      const nextLog = logActivity(s.activityLog, 'Category Deleted', target?.name ?? id);
      const next = { ...s, products: nextProducts, categories: nextCategories, activityLog: nextLog };
      persistState(next);
      return { products: nextProducts, categories: nextCategories, activityLog: nextLog };
    });
    return { ok: true };
  },

  reorderCategories: (orderedIds) => {
    set((state) => {
      const map = new Map(state.categories.map((c) => [c.id, c]));
      const reordered = orderedIds
        .map((id, idx) => {
          const item = map.get(id);
          return item ? { ...item, order: idx + 1 } : null;
        })
        .filter((x): x is Category => Boolean(x));
      const nextLog = logActivity(state.activityLog, 'Categories Reordered', `${reordered.length} categories`);
      const next = { ...state, categories: reordered, activityLog: nextLog };
      persistState(next);
      return { categories: reordered, activityLog: nextLog };
    });
  },

  updateCustomisationConfig: (patch) => {
    set((state) => {
      const nextCustomisation = { ...state.customisation, ...patch };
      const nextLog = logActivity(state.activityLog, 'Customisation Updated', 'Updated Bake Your Cake options');
      const next = { ...state, customisation: nextCustomisation, activityLog: nextLog };
      persistState(next);
      return { customisation: nextCustomisation, activityLog: nextLog };
    });
  },

  addAccessory: (item) => {
    const created: Accessory = { ...item, id: generateId('acc') };
    set((state) => {
      const nextAccessories = [...state.accessories, created];
      const nextLog = logActivity(state.activityLog, 'Accessory Added', created.name);
      const next = { ...state, accessories: nextAccessories, activityLog: nextLog };
      persistState(next);
      return { accessories: nextAccessories, activityLog: nextLog };
    });
  },

  updateAccessory: (id, patch) => {
    set((state) => {
      const nextAccessories = state.accessories.map((a) => (a.id === id ? { ...a, ...patch } : a));
      const nextLog = logActivity(state.activityLog, 'Accessory Updated', patch.name ?? id);
      const next = { ...state, accessories: nextAccessories, activityLog: nextLog };
      persistState(next);
      return { accessories: nextAccessories, activityLog: nextLog };
    });
  },

  deleteAccessory: (id) => {
    set((state) => {
      const target = state.accessories.find((a) => a.id === id);
      const nextAccessories = state.accessories.filter((a) => a.id !== id);
      const nextLog = logActivity(state.activityLog, 'Accessory Deleted', target?.name ?? id);
      const next = { ...state, accessories: nextAccessories, activityLog: nextLog };
      persistState(next);
      return { accessories: nextAccessories, activityLog: nextLog };
    });
  },

  addCafeItem: (item) => {
    const created: CafeItem = { ...item, id: generateId('adda') };
    set((state) => {
      const nextCafe = [...state.cafeItems, created];
      const nextLog = logActivity(state.activityLog, 'Addaholic Item Added', created.name);
      const next = { ...state, cafeItems: nextCafe, activityLog: nextLog };
      persistState(next);
      return { cafeItems: nextCafe, activityLog: nextLog };
    });
  },

  updateCafeItem: (id, patch) => {
    set((state) => {
      const nextCafe = state.cafeItems.map((c) => (c.id === id ? { ...c, ...patch } : c));
      const nextLog = logActivity(state.activityLog, 'Addaholic Item Updated', patch.name ?? id);
      const next = { ...state, cafeItems: nextCafe, activityLog: nextLog };
      persistState(next);
      return { cafeItems: nextCafe, activityLog: nextLog };
    });
  },

  deleteCafeItem: (id) => {
    set((state) => {
      const target = state.cafeItems.find((c) => c.id === id);
      const nextCafe = state.cafeItems
        .filter((c) => c.id !== id)
        .map((c, idx) => ({ ...c, order: idx + 1 }));
      const nextLog = logActivity(state.activityLog, 'Addaholic Item Deleted', target?.name ?? id);
      const next = { ...state, cafeItems: nextCafe, activityLog: nextLog };
      persistState(next);
      return { cafeItems: nextCafe, activityLog: nextLog };
    });
  },

  reorderCafeItems: (orderedIds) => {
    set((state) => {
      const map = new Map(state.cafeItems.map((c) => [c.id, c]));
      const reordered = orderedIds
        .map((id, idx) => {
          const item = map.get(id);
          return item ? { ...item, order: idx + 1 } : null;
        })
        .filter((x): x is CafeItem => Boolean(x));
      const nextLog = logActivity(state.activityLog, 'Addaholic Items Reordered', `${reordered.length} items`);
      const next = { ...state, cafeItems: reordered, activityLog: nextLog };
      persistState(next);
      return { cafeItems: reordered, activityLog: nextLog };
    });
  },

  submitOrderEnquiry: (input) => {
    const now = new Date().toISOString();
    const created: OrderEnquiry = {
      ...input,
      id: generateId('ord'),
      enquiryCode: generateEnquiryCode(),
      status: 'new_enquiry',
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const nextOrders = [created, ...state.orders];
      const nextLog = logActivity(
        state.activityLog,
        'New Order Enquiry',
        `${created.enquiryCode} · ${created.customer.name}`
      );
      const next = { ...state, orders: nextOrders, activityLog: nextLog };
      persistState(next);
      return { orders: nextOrders, activityLog: nextLog };
    });
    return created;
  },

  updateOrderStatus: (id, status, notes) => {
    set((state) => {
      const nextOrders = state.orders.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              notes: notes !== undefined ? notes : o.notes,
              updatedAt: new Date().toISOString(),
            }
          : o
      );
      const target = nextOrders.find((o) => o.id === id);
      const nextLog = logActivity(
        state.activityLog,
        'Order Status Updated',
        `${target?.enquiryCode ?? id} → ${status.replace('_', ' ')}`
      );
      const next = { ...state, orders: nextOrders, activityLog: nextLog };
      persistState(next);
      return { orders: nextOrders, activityLog: nextLog };
    });
  },

  getDerivedCustomers: () => {
    const orders = get().orders;
    const byPhone = new Map<string, CustomerRecord>();
    for (const order of orders) {
      const phoneKey = order.customer.phone.replace(/\s+/g, '');
      const existing = byPhone.get(phoneKey);
      const cakeSummary = `${order.cake.productName}${order.cake.weight ? ` (${order.cake.weight})` : ''}`;
      if (!existing) {
        byPhone.set(phoneKey, {
          id: `cust-${phoneKey}`,
          name: order.customer.name,
          phone: order.customer.phone,
          email: order.customer.email,
          enquiryIds: [order.id],
          lastEnquiryAt: order.createdAt,
          totalEnquiries: 1,
          preferredNotes: [cakeSummary],
        });
      } else {
        existing.enquiryIds.push(order.id);
        existing.totalEnquiries += 1;
        if (order.createdAt > existing.lastEnquiryAt) {
          existing.lastEnquiryAt = order.createdAt;
        }
        if (!existing.preferredNotes.includes(cakeSummary)) {
          existing.preferredNotes.push(cakeSummary);
        }
      }
    }
    return Array.from(byPhone.values()).sort((a, b) =>
      b.lastEnquiryAt.localeCompare(a.lastEnquiryAt)
    );
  },

  submitBakeWallMemory: (sub) => {
    const created: BakeWallSubmission = {
      ...sub,
      id: generateId('bw'),
      status: 'pending',
      featured: false,
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const nextWall = [created, ...state.bakeWall];
      const nextLog = logActivity(
        state.activityLog,
        'Bake Wall Submission',
        `${created.customerName} (${created.occasion}) — awaiting review`
      );
      const next = { ...state, bakeWall: nextWall, activityLog: nextLog };
      persistState(next);
      return { bakeWall: nextWall, activityLog: nextLog };
    });
    return created;
  },

  moderateBakeWall: (id, status) => {
    set((state) => {
      const nextWall = state.bakeWall.map((item) => (item.id === id ? { ...item, status } : item));
      const target = nextWall.find((i) => i.id === id);
      const nextLog = logActivity(
        state.activityLog,
        'Bake Wall Moderated',
        `${target?.customerName ?? id} → ${status}`
      );
      const next = { ...state, bakeWall: nextWall, activityLog: nextLog };
      persistState(next);
      return { bakeWall: nextWall, activityLog: nextLog };
    });
  },

  updateBakeWallItem: (id, patch) => {
    set((state) => {
      const nextWall = state.bakeWall.map((item) => (item.id === id ? { ...item, ...patch } : item));
      const nextLog = logActivity(state.activityLog, 'Bake Wall Entry Updated', patch.customerName ?? id);
      const next = { ...state, bakeWall: nextWall, activityLog: nextLog };
      persistState(next);
      return { bakeWall: nextWall, activityLog: nextLog };
    });
  },

  deleteBakeWallItem: (id) => {
    set((state) => {
      const target = state.bakeWall.find((i) => i.id === id);
      const nextWall = state.bakeWall.filter((i) => i.id !== id);
      const nextLog = logActivity(state.activityLog, 'Bake Wall Entry Removed', target?.customerName ?? id);
      const next = { ...state, bakeWall: nextWall, activityLog: nextLog };
      persistState(next);
      return { bakeWall: nextWall, activityLog: nextLog };
    });
  },

  addOffer: (offer) => {
    const created: Offer = { ...offer, id: generateId('offer') };
    set((state) => {
      const nextOffers = [created, ...state.offers];
      const nextLog = logActivity(state.activityLog, 'Offer Created', created.title);
      const next = { ...state, offers: nextOffers, activityLog: nextLog };
      persistState(next);
      return { offers: nextOffers, activityLog: nextLog };
    });
  },

  updateOffer: (id, patch) => {
    set((state) => {
      const nextOffers = state.offers.map((o) => (o.id === id ? { ...o, ...patch } : o));
      const nextLog = logActivity(state.activityLog, 'Offer Updated', patch.title ?? id);
      const next = { ...state, offers: nextOffers, activityLog: nextLog };
      persistState(next);
      return { offers: nextOffers, activityLog: nextLog };
    });
  },

  deleteOffer: (id) => {
    set((state) => {
      const target = state.offers.find((o) => o.id === id);
      const nextOffers = state.offers.filter((o) => o.id !== id);
      const nextLog = logActivity(state.activityLog, 'Offer Deleted', target?.title ?? id);
      const next = { ...state, offers: nextOffers, activityLog: nextLog };
      persistState(next);
      return { offers: nextOffers, activityLog: nextLog };
    });
  },

  addTestimonial: (t) => {
    const created: Testimonial = { ...t, id: generateId('test') };
    set((state) => {
      const nextList = [...state.testimonials, created];
      const nextLog = logActivity(state.activityLog, 'Testimonial Added', created.author);
      const next = { ...state, testimonials: nextList, activityLog: nextLog };
      persistState(next);
      return { testimonials: nextList, activityLog: nextLog };
    });
  },

  updateTestimonial: (id, patch) => {
    set((state) => {
      const nextList = state.testimonials.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const nextLog = logActivity(state.activityLog, 'Testimonial Updated', patch.author ?? id);
      const next = { ...state, testimonials: nextList, activityLog: nextLog };
      persistState(next);
      return { testimonials: nextList, activityLog: nextLog };
    });
  },

  deleteTestimonial: (id) => {
    set((state) => {
      const nextList = state.testimonials.filter((t) => t.id !== id);
      const nextLog = logActivity(state.activityLog, 'Testimonial Deleted', id);
      const next = { ...state, testimonials: nextList, activityLog: nextLog };
      persistState(next);
      return { testimonials: nextList, activityLog: nextLog };
    });
  },

  addMediaAsset: (asset) => {
    set((state) => {
      const nextMedia = [asset, ...state.mediaLibrary];
      const nextLog = logActivity(state.activityLog, 'Media Uploaded', asset.name);
      const next = { ...state, mediaLibrary: nextMedia, activityLog: nextLog };
      persistState(next);
      return { mediaLibrary: nextMedia, activityLog: nextLog };
    });
  },

  replaceMediaAsset: (id, patch) => {
    set((state) => {
      const nextMedia = state.mediaLibrary.map((m) => (m.id === id ? { ...m, ...patch } : m));
      const nextLog = logActivity(state.activityLog, 'Media Replaced', patch.name ?? id);
      const next = { ...state, mediaLibrary: nextMedia, activityLog: nextLog };
      persistState(next);
      return { mediaLibrary: nextMedia, activityLog: nextLog };
    });
  },

  deleteMediaAsset: async (id) => {
    const state = get();
    const asset = state.mediaLibrary.find((m) => m.id === id);
    if (!asset) return { ok: false, reason: 'Media asset not found.' };

    const ref = asset.url ?? '';
    const inUse =
      state.products.some((p) => p.images.includes(ref)) ||
      state.categories.some((c) => c.image === ref) ||
      state.accessories.some((a) => a.image === ref) ||
      state.cafeItems.some((c) => c.image === ref) ||
      state.offers.some((o) => o.image === ref) ||
      state.bakeWall.some((b) => b.image === ref) ||
      state.content.home.heroImage === ref ||
      state.content.home.introImage === ref ||
      state.content.home.customSectionImage === ref ||
      state.content.home.liveShowcaseImage === ref ||
      state.content.home.addaholicSectionImage === ref;

    if (inUse) {
      return {
        ok: false,
        reason: 'This image is currently assigned to active products, categories, or page sections. Replace those references before deleting.',
      };
    }

    if (isIdbRef(ref)) {
      await deleteMediaBlob(ref);
    }

    set((s) => {
      const nextMedia = s.mediaLibrary.filter((m) => m.id !== id);
      const nextLog = logActivity(s.activityLog, 'Media Deleted', asset.name);
      const next = { ...s, mediaLibrary: nextMedia, activityLog: nextLog };
      persistState(next);
      return { mediaLibrary: nextMedia, activityLog: nextLog };
    });

    return { ok: true };
  },

  updateContent: (section, patch) => {
    set((state) => {
      const nextContent: WebsiteContent = {
        ...state.content,
        [section]: {
          ...state.content[section],
          ...patch,
        },
      };
      const nextLog = logActivity(state.activityLog, 'Website Content Published', `Updated ${section} section`);
      const next = { ...state, content: nextContent, activityLog: nextLog };
      persistState(next);
      return { content: nextContent, activityLog: nextLog };
    });
  },

  updateSettings: (patch) => {
    set((state) => {
      const nextSettings = { ...state.settings, ...patch };
      const nextLog = logActivity(state.activityLog, 'Business Settings Saved', 'Updated storefront configuration');
      const next = { ...state, settings: nextSettings, activityLog: nextLog };
      persistState(next);
      return { settings: nextSettings, activityLog: nextLog };
    });
  },

  resetDemoData: async () => {
    await clearAllMediaBlobs();
    const fresh = localBakeryRepository.resetState(INITIAL_BAKERY_SEED);
    set({
      ...fresh,
      toastMessage: 'Demo data restored to initial seed.',
    });
  },

  syncFromStorage: () => {
    const loaded = localBakeryRepository.loadState(INITIAL_BAKERY_SEED);
    const session = localBakeryRepository.loadAdminSession();
    set({ ...loaded, adminSession: session });
  },
}));

// Cross-tab synchronization
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      useBakeryStore.getState().syncFromStorage();
    }
  });
}
