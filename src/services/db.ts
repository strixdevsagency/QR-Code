import type {
  User,
  SavedQRCode,
  SavedLogo,
  AdSlotConfig,
  SponsorshipLead,
  AnalyticsConfig,
  PricingPlan,
  LicenseCode,
  LicenseDuration,
  PackageOrder,
  PackageOrderStatus,
  UserTier,
  ActiveLicenseSession,
} from '../types';
import { PRICING_PLANS } from './payment';
import {
  supabase,
  isSupabaseConfigured,
  uploadImageToSupabase,
  deleteImageFromSupabase,
} from './supabase';
import { getDynamicQRUrl } from '../utils/url';

const DEFAULT_PACKAGES: PricingPlan[] = Object.values(PRICING_PLANS).filter((p) => p.isActive !== false);
const DEFAULT_ANALYTICS: AnalyticsConfig = {
  googleAnalyticsId: '',
  googleAnalyticsEnabled: false,
  googleTagManagerId: '',
  googleTagManagerEnabled: false,
  adSensePublisherId: 'ca-pub-9387112526186086',
  adSenseEnabled: true,
};
const DEFAULT_ADS: AdSlotConfig[] = [
  { id: 'leaderboard', name: 'Top Header Leaderboard', description: 'Above the fold (728x90 / 320x50)', dimensions: '728x90', enabled: true, adClient: '', adSlot: '', customHtml: '' },
  { id: 'sidebar', name: 'Preview Canvas Sticky Sidebar', description: 'Next to the live QR canvas (300x250)', dimensions: '300x250', enabled: true, adClient: '', adSlot: '', customHtml: '' },
  { id: 'infeed', name: 'Mid-Page In-Feed Banner', description: 'Between generator and comparison section', dimensions: 'Responsive', enabled: true, adClient: '', adSlot: '', customHtml: '' },
  { id: 'modal', name: 'Download Countdown Interstitial', description: 'Shown during 3s free download countdown', dimensions: '300x250', enabled: true, adClient: '', adSlot: '', customHtml: '' },
];

const USERS_KEY = 'strix_users_v3';
const QR_KEY = 'strix_qrcodes_v3';
const LOGOS_KEY = 'strix_logos_v3';
const ADS_KEY = 'strix_ads_v3';
const LEADS_KEY = 'strix_leads_v3';
const ANALYTICS_KEY = 'strix_analytics_v3';
const CURRENT_USER_KEY = 'strix_current_user_v3';
const PACKAGES_KEY = 'strix_packages_v3';
const CODES_KEY = 'strix_codes_v3';
const DELETED_CODES_KEY = 'strix_deleted_codes_v3';
const ORDERS_KEY = 'strix_orders_v3';
const LICENSE_SESSION_KEY = 'strix_license_session_v3';

async function syncToSupabase(promiseLike: any): Promise<any> {
  if (!promiseLike) return null;
  try {
    const res = await promiseLike;
    if (res?.error) {
      console.warn('[Strix Cloud Sync] PostgreSQL warning:', res.error);
    }
    return res;
  } catch (err) {
    console.error('[Strix Cloud Sync] Network failure:', err);
    return null;
  }
}

class DatabaseService {
  private memoryStore = new Map<string, string>();

  private getItem<T>(key: string, fallback: T): T {
    try {
      const data = this.memoryStore.get(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      this.memoryStore.set(key, JSON.stringify(value));
    } catch (e) {
      console.error('Memory store write error', e);
    }
  }

  // --- License Session Persistence ---
  getActiveLicenseSession(): ActiveLicenseSession | null {
    const session = this.getItem<ActiveLicenseSession | null>(LICENSE_SESSION_KEY, null);
    if (!session) return null;
    if (session.tierExpiresAt) {
      if (new Date(session.tierExpiresAt).getTime() < Date.now()) {
        this.clearActiveLicenseSession();
        return null;
      }
    }
    return session;
  }

  saveActiveLicenseSession(session: ActiveLicenseSession): void {
    this.setItem(LICENSE_SESSION_KEY, session);
  }

  clearActiveLicenseSession(): void {
    this.memoryStore.delete(LICENSE_SESSION_KEY);
  }

  // --- Auth & Users ---
  getCurrentUser(): User | null {
    let user = this.getItem<User | null>(CURRENT_USER_KEY, null);
    const licenseSession = this.getActiveLicenseSession();

    if (licenseSession) {
      if (!user) {
        user = {
          id: 'usr_pro_session',
          email: licenseSession.email || 'pro-member@strixdevs.com',
          name: 'Pro License Member',
          role: 'user',
          tier: licenseSession.tier,
          tierExpiresAt: licenseSession.tierExpiresAt,
          activeRedeemedCode: licenseSession.code,
          createdAt: licenseSession.activatedAt,
        };
        this.setItem(CURRENT_USER_KEY, user);
      } else if (user.role !== 'admin') {
        user.tier = licenseSession.tier;
        user.tierExpiresAt = licenseSession.tierExpiresAt;
        user.activeRedeemedCode = licenseSession.code;
        this.setItem(CURRENT_USER_KEY, user);
      }
    } else if (user) {
      // Check if subscription has expired
      if (user.tier && user.tier !== 'free' && user.role !== 'admin' && user.tierExpiresAt) {
        if (new Date(user.tierExpiresAt).getTime() < Date.now()) {
          user.tier = 'free';
          user.tierExpiresAt = null;
          this.setItem(CURRENT_USER_KEY, user);
          this.updateUserTier(user.id, 'free', null);
        }
      }
    }
    return user;
  }

  setCurrentUser(user: User | null): void {
    this.setItem(CURRENT_USER_KEY, user);
  }

  getUsers(): User[] {
    return this.getItem<User[]>(USERS_KEY, []);
  }

  async syncUsersFromSupabase(): Promise<User[]> {
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          const mapped: User[] = data.map((p: any) => ({
            id: p.id,
            name: p.name || p.email.split('@')[0],
            email: p.email,
            role: (p.role as import('../types').UserRole) || 'user',
            tier: (p.tier as import('../types').UserTier) || 'free',
            createdAt: p.created_at,
            avatarUrl: p.avatar_url || undefined,
          }));
          this.setItem(USERS_KEY, mapped);
          return mapped;
        }
      } catch (e) {
        console.warn('Failed to sync profiles from Supabase:', e);
      }
    }
    return this.getUsers();
  }

  saveUserProfile(user: User): User {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase());
    if (index >= 0) {
      users[index] = { ...users[index], ...user };
    } else {
      users.unshift(user);
    }
    this.setItem(USERS_KEY, users);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('profiles').upsert(
          {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tier: user.tier || 'free',
            avatar_url: user.avatarUrl || null,
            created_at: user.createdAt,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'email' }
        )
      );
    }
    return user;
  }

  createUser(data: { name: string; email: string; role?: import('../types').UserRole; tier?: import('../types').UserTier }): User {
    const users = this.getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (existing) {
      existing.name = data.name || existing.name;
      if (data.role) existing.role = data.role;
      if (data.tier) existing.tier = data.tier;
      this.setItem(USERS_KEY, users);
      if (isSupabaseConfigured() && supabase) {
        syncToSupabase(
          supabase.from('profiles').upsert(
            {
              id: existing.id,
              email: existing.email,
              name: existing.name,
              role: existing.role,
              tier: existing.tier || 'free',
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'email' }
          )
        );
      }
      return existing;
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: data.name,
      email: data.email,
      role: data.role || 'user',
      tier: data.tier || 'free',
      createdAt: new Date().toISOString(),
    };

    users.unshift(newUser);
    this.setItem(USERS_KEY, users);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('profiles').upsert(
          {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            tier: newUser.tier,
            created_at: newUser.createdAt,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'email' }
        )
      );
    }
    return newUser;
  }

  updateUserRole(userId: string, role: import('../types').UserRole): User | null {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (user) {
      user.role = role;
      this.setItem(USERS_KEY, users);
      const current = this.getCurrentUser();
      if (current && current.id === userId) {
        current.role = role;
        this.setCurrentUser(current);
      }
      if (isSupabaseConfigured() && supabase) {
        syncToSupabase(
          supabase
            .from('profiles')
            .update({ role, updated_at: new Date().toISOString() })
            .eq('id', userId)
        );
      }
      return user;
    }
    return null;
  }

  deleteUser(userId: string): boolean {
    let users = this.getUsers();
    const initialLen = users.length;
    users = users.filter((u) => u.id !== userId);
    if (users.length !== initialLen) {
      this.setItem(USERS_KEY, users);
      if (isSupabaseConfigured() && supabase) {
        syncToSupabase(supabase.from('profiles').delete().eq('id', userId));
      }
      return true;
    }
    return false;
  }

  registerUser(name: string, email: string): User {
    const users = this.getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      this.setCurrentUser(existing);
      return existing;
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name,
      email,
      role: 'user',
      tier: 'free',
      createdAt: new Date().toISOString(),
    };

    users.unshift(newUser);
    this.setItem(USERS_KEY, users);
    this.setCurrentUser(newUser);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('profiles').upsert(
          {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            tier: newUser.tier,
            created_at: newUser.createdAt,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'email' }
        )
      );
    }
    return newUser;
  }

  loginUser(email: string): User | null {
    const users = this.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      this.setCurrentUser(found);
      return found;
    }
    return null;
  }

  logout(): void {
    this.setItem(CURRENT_USER_KEY, null);
    this.clearActiveLicenseSession();
  }

  updateUserTier(
    userId: string,
    tier: import('../types').UserTier,
    tierExpiresAt?: string | null,
    redeemedCode?: string | null
  ): User | null {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (user) {
      user.tier = tier;
      if (tierExpiresAt !== undefined) user.tierExpiresAt = tierExpiresAt;
      if (redeemedCode !== undefined) user.activeRedeemedCode = redeemedCode;
      this.setItem(USERS_KEY, users);
      const current = this.getItem<User | null>(CURRENT_USER_KEY, null);
      if (current && (current.id === userId || current.email.toLowerCase() === user.email.toLowerCase())) {
        current.tier = tier;
        if (tierExpiresAt !== undefined) current.tierExpiresAt = tierExpiresAt;
        if (redeemedCode !== undefined) current.activeRedeemedCode = redeemedCode;
        this.setCurrentUser(current);
      }
      if (isSupabaseConfigured() && supabase) {
        syncToSupabase(
          supabase
            .from('profiles')
            .update({ tier, updated_at: new Date().toISOString() })
            .or(`id.eq.${userId},email.ilike.${user.email.toLowerCase().trim()}`)
        );
      }
      return user;
    }
    const current = this.getItem<User | null>(CURRENT_USER_KEY, null);
    if (current) {
      current.tier = tier;
      if (tierExpiresAt !== undefined) current.tierExpiresAt = tierExpiresAt;
      if (redeemedCode !== undefined) current.activeRedeemedCode = redeemedCode;
      this.setCurrentUser(current);
      if (isSupabaseConfigured() && supabase && current.email) {
        syncToSupabase(
          supabase
            .from('profiles')
            .update({ tier, updated_at: new Date().toISOString() })
            .or(`id.eq.${current.id},email.ilike.${current.email.toLowerCase().trim()}`)
        );
      }
      return current;
    }
    return null;
  }

  // --- QR Codes ---
  getAllQRs(): SavedQRCode[] {
    return this.getItem<SavedQRCode[]>(QR_KEY, []);
  }

  getUserQRs(userId: string): SavedQRCode[] {
    return this.getAllQRs().filter((q) => q.userId === userId);
  }

  async fetchUserQRs(userId: string): Promise<SavedQRCode[]> {
    // 1. Prefer server API (/api/qr) as authoritative source for scan counts & cross-device vault
    if (typeof window !== 'undefined' && userId && userId !== 'guest') {
      try {
        const headers: Record<string, string> = {};
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
        }
        const res = await fetch(`/api/qr?userId=${encodeURIComponent(userId)}`, { headers });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.qrs) && json.qrs.length > 0) {
            const allCached = this.getAllQRs().filter((q) => q.userId !== userId);
            this.setItem(QR_KEY, [...json.qrs, ...allCached]);
            return json.qrs;
          }
        }
      } catch {
        // Fallback to direct Supabase / cache
      }
    }

    // 2. Direct Supabase query fallback
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('qr_codes')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped: SavedQRCode[] = data.map((d: any) => ({
            id: d.id,
            userId: d.user_id,
            title: d.title,
            qrType: d.qr_type,
            payload: d.payload,
            design: d.design,
            downloadCount: d.download_count || 0,
            createdAt: d.created_at,
            isDynamic: Boolean(d.is_dynamic),
            dynamicConfig: d.dynamic_config,
          }));
          const allCached = this.getAllQRs().filter((q) => q.userId !== userId);
          this.setItem(QR_KEY, [...mapped, ...allCached]);
          return mapped;
        }
      } catch (err) {
        console.warn('Failed to fetch QRs from Supabase:', err);
      }
    }
    return this.getUserQRs(userId);
  }

  getQRById(id: string): SavedQRCode | null {
    return this.getAllQRs().find((q) => q.id === id) || null;
  }

  saveQRCode(data: any): SavedQRCode {
    const qrs = this.getAllQRs();
    const newQR: SavedQRCode = {
      id: data.id || `sqr_${Date.now()}`,
      userId: data.userId,
      title: data.title,
      qrType: data.qrType,
      payload: data.payload,
      design: data.design,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      isDynamic: Boolean(data.isDynamic),
      dynamicConfig: data.dynamicConfig,
    };

    if (newQR.isDynamic) {
      newQR.payload = getDynamicQRUrl(newQR.id);
    }

    qrs.unshift(newQR);
    this.setItem(QR_KEY, qrs);

    // Sync with production cloud registry and Supabase
    this.saveQRCodeCloud(newQR).catch((err) => {
      console.warn('[Strix Cloud QR] Async cloud sync deferred/warning:', err);
    });

    return newQR;
  }

  async saveQRCodeAsync(data: any): Promise<SavedQRCode> {
    const qrs = this.getAllQRs();
    const newQR: SavedQRCode = {
      id: data.id || `sqr_${Date.now()}`,
      userId: data.userId,
      title: data.title,
      qrType: data.qrType,
      payload: data.payload,
      design: data.design,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      isDynamic: Boolean(data.isDynamic),
      dynamicConfig: data.dynamicConfig,
    };

    if (newQR.isDynamic) {
      newQR.payload = getDynamicQRUrl(newQR.id);
    }

    qrs.unshift(newQR);
    this.setItem(QR_KEY, qrs);

    await this.saveQRCodeCloud(newQR);
    return newQR;
  }

  async saveQRCodeCloud(newQR: SavedQRCode): Promise<void> {
    const promises: Promise<any>[] = [];

    // 1. Sync to Next.js API / Registry
    if (typeof window !== 'undefined') {
      promises.push(
        (async () => {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (supabase) {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
          }
          const res = await fetch('/api/qr', {
            method: 'POST',
            headers,
            body: JSON.stringify(newQR),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Failed to register QR: HTTP ${res.status}`);
          }
        })()
      );
    }

    // 2. Direct Supabase PostgreSQL upsert if configured
    if (isSupabaseConfigured() && supabase) {
      promises.push(
        Promise.resolve(
          supabase.from('qr_codes').upsert(
            {
              id: newQR.id,
              user_id: newQR.userId || null,
              title: newQR.title,
              qr_type: newQR.qrType,
              payload: newQR.payload,
              design: newQR.design,
              is_dynamic: newQR.isDynamic,
              dynamic_config: newQR.dynamicConfig,
              download_count: newQR.downloadCount || 0,
              created_at: newQR.createdAt,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          )
        ).then(({ error }: any) => {
          if (error) {
            console.warn('[Strix DB] Supabase qr_codes upsert notice:', error);
          }
        })
      );
    }

    if (promises.length > 0) {
      await Promise.all(promises);
    }
  }

  updateQRCode(id: string, updates: Partial<SavedQRCode>): void {
    const qrs = this.getAllQRs().map((q) => (q.id === id ? { ...q, ...updates } : q));
    this.setItem(QR_KEY, qrs);

    const updated = qrs.find((q) => q.id === id);
    if (updated) {
      this.saveQRCodeCloud(updated).catch((err) => {
        console.warn('[Strix Cloud QR] Update deferred/warning:', err);
      });
    }
  }

  async updateQRCodeAsync(id: string, updates: Partial<SavedQRCode>): Promise<SavedQRCode | null> {
    const qrs = this.getAllQRs().map((q) => (q.id === id ? { ...q, ...updates } : q));
    this.setItem(QR_KEY, qrs);

    const updated = qrs.find((q) => q.id === id);
    if (updated) {
      await this.saveQRCodeCloud(updated);
      return updated;
    }
    return null;
  }

  deleteQRCode(id: string): void {
    this.setItem(QR_KEY, this.getAllQRs().filter((q) => q.id !== id));
    if (isSupabaseConfigured() && supabase) {
      supabase.from('qr_codes').delete().eq('id', id).then(({ error }) => {
        if (error) console.error('Failed to delete QR from Supabase:', error);
      });
    }
  }

  async deleteQRCodeAsync(id: string): Promise<boolean> {
    this.setItem(QR_KEY, this.getAllQRs().filter((q) => q.id !== id));
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('qr_codes').delete().eq('id', id);
      if (error) {
        console.error('Failed to delete QR from Supabase:', error);
        return false;
      }
    }
    return true;
  }

  // --- Dynamic Ephemeral Resolver ---
  recordScan(id: string, options?: { pin?: string; userAgent?: string }): {
    status: 'success' | 'burned' | 'expired' | 'revoked' | 'not_found' | 'pin_required';
    qr?: SavedQRCode;
    destination?: string;
    destinationType?: SavedQRCode['qrType'];
    burnTimestamp?: string;
  } {
    const qr = this.getQRById(id);
    if (!qr) return { status: 'not_found' };

    if (!qr.isDynamic || !qr.dynamicConfig) {
      return { status: 'success', qr, destination: qr.payload, destinationType: qr.qrType };
    }

    const cfg = qr.dynamicConfig;
    if (cfg.isRevoked) return { status: 'revoked', qr };

    if (cfg.isBurned || (cfg.mode === 'one_time' && cfg.currentScans >= (cfg.maxScans || 1))) {
      return { status: 'burned', qr, burnTimestamp: cfg.burnedAt || qr.createdAt };
    }

    if (cfg.mode === 'time_limited' && cfg.expiresAt) {
      if (Date.now() > new Date(cfg.expiresAt).getTime()) return { status: 'expired', qr };
    }

    // PIN Protection Check
    if (cfg.pinProtected && cfg.pinCode) {
      if (!options?.pin || options.pin !== cfg.pinCode) {
        const sanitizedQr: SavedQRCode = {
          ...qr,
          dynamicConfig: {
            ...cfg,
            pinCode: undefined,
            destinationPayload: '',
          },
        };
        return { status: 'pin_required', qr: sanitizedQr };
      }
    }

    let resolvedDestination = cfg.destinationPayload;

    // Smart Routing Logic
    if (cfg.smartRouting?.enabled) {
      const ua = options?.userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : '');
      const isIOS = /iPhone|iPad|iPod/i.test(ua);
      const isAndroid = /Android/i.test(ua);

      if (isIOS && cfg.smartRouting.iosUrl) {
        resolvedDestination = cfg.smartRouting.iosUrl;
      } else if (isAndroid && cfg.smartRouting.androidUrl) {
        resolvedDestination = cfg.smartRouting.androidUrl;
      } else if (cfg.smartRouting.timeScheduled && cfg.smartRouting.scheduleUrl) {
        const now = new Date();
        const currentHour = now.getHours();
        const startHour = cfg.smartRouting.timeStart ? parseInt(cfg.smartRouting.timeStart.split(':')[0], 10) : 0;
        const endHour = cfg.smartRouting.timeEnd ? parseInt(cfg.smartRouting.timeEnd.split(':')[0], 10) : 24;
        if (currentHour >= startHour && currentHour < endHour) {
          resolvedDestination = cfg.smartRouting.scheduleUrl;
        }
      }
    }

    const newScans = (cfg.currentScans || 0) + 1;
    const shouldBurn = cfg.mode === 'one_time' && newScans >= (cfg.maxScans || 1);

    const updatedConfig = {
      ...cfg,
      currentScans: newScans,
      isBurned: shouldBurn,
      burnedAt: shouldBurn ? new Date().toISOString() : cfg.burnedAt,
    };

    this.updateQRCode(id, { dynamicConfig: updatedConfig });
    return {
      status: 'success',
      qr: { ...qr, dynamicConfig: updatedConfig },
      destination: resolvedDestination,
      destinationType: cfg.destinationType,
    };
  }

  toggleRevokeQR(id: string): boolean {
    const qr = this.getQRById(id);
    if (!qr || !qr.dynamicConfig) return false;
    const newRevoked = !qr.dynamicConfig.isRevoked;
    this.updateQRCode(id, {
      dynamicConfig: { ...qr.dynamicConfig, isRevoked: newRevoked },
    });
    return newRevoked;
  }

  // --- Logos ---
  getUserLogos(userId: string): SavedLogo[] {
    return this.getItem<SavedLogo[]>(LOGOS_KEY, []).filter((l) => l.userId === userId);
  }

  async fetchUserLogos(userId: string): Promise<SavedLogo[]> {
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('user_logos')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped: SavedLogo[] = data.map((l: any) => ({
            id: l.id,
            userId: l.user_id,
            name: l.name,
            url: l.url,
            storagePath: l.storage_path,
            createdAt: l.created_at,
          }));
          const allCached = this.getItem<SavedLogo[]>(LOGOS_KEY, []).filter((l) => l.userId !== userId);
          this.setItem(LOGOS_KEY, [...mapped, ...allCached]);
          return mapped;
        }
      } catch (err) {
        console.warn('Failed to fetch logos from Supabase:', err);
      }
    }
    return this.getUserLogos(userId);
  }

  saveLogo(userId: string, name: string, url: string, storagePath?: string): SavedLogo {
    const logos = this.getItem<SavedLogo[]>(LOGOS_KEY, []);
    const newLogo: SavedLogo = {
      id: `logo_${Date.now()}`,
      userId,
      name,
      url,
      storagePath,
      createdAt: new Date().toISOString(),
    };
    logos.unshift(newLogo);
    this.setItem(LOGOS_KEY, logos);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('user_logos').upsert({
          id: newLogo.id,
          user_id: newLogo.userId,
          name: newLogo.name,
          url: newLogo.url,
          storage_path: newLogo.storagePath || null,
          created_at: newLogo.createdAt,
        })
      );
    }

    return newLogo;
  }

  async uploadUserLogo(userId: string, file: File): Promise<SavedLogo> {
    let logoUrl: string = '';
    let storagePath: string | undefined = undefined;

    // 1. Try uploading to Supabase Storage ('logos' bucket)
    if (isSupabaseConfigured() && supabase) {
      const uploadRes = await uploadImageToSupabase(userId, file);
      if (uploadRes.url) {
        logoUrl = uploadRes.url;
        storagePath = uploadRes.storagePath || undefined;
      }
    }

    // 2. Fallback to base64 data-url if storage was unavailable
    if (!logoUrl) {
      logoUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    return this.saveLogo(userId, file.name, logoUrl, storagePath);
  }

  deleteLogo(id: string): void {
    const logos = this.getItem<SavedLogo[]>(LOGOS_KEY, []);
    const target = logos.find((l) => l.id === id);
    this.setItem(LOGOS_KEY, logos.filter((l) => l.id !== id));

    if (target?.storagePath) {
      deleteImageFromSupabase(target.storagePath).catch(() => {});
    }
    if (isSupabaseConfigured() && supabase) {
      supabase.from('user_logos').delete().eq('id', id).then(({ error }) => {
        if (error) console.warn('[Strix DB] Supabase logo delete warning:', error);
      });
    }
  }

  async deleteLogoAsync(id: string): Promise<boolean> {
    const logos = this.getItem<SavedLogo[]>(LOGOS_KEY, []);
    const target = logos.find((l) => l.id === id);
    this.setItem(LOGOS_KEY, logos.filter((l) => l.id !== id));

    if (target?.storagePath) {
      await deleteImageFromSupabase(target.storagePath);
    }
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('user_logos').delete().eq('id', id);
      if (error) {
        console.error('Failed to delete logo from Supabase:', error);
        return false;
      }
    }
    return true;
  }

  // --- AdSense & Analytics ---
  getAdSlots(): AdSlotConfig[] {
    return this.getItem<AdSlotConfig[]>(ADS_KEY, DEFAULT_ADS);
  }

  updateAdSlot(id: string, updates: Partial<AdSlotConfig>): void {
    this.setItem(ADS_KEY, this.getAdSlots().map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }

  getAnalyticsConfig(): AnalyticsConfig {
    return this.getItem<AnalyticsConfig>(ANALYTICS_KEY, DEFAULT_ANALYTICS);
  }

  saveAnalyticsConfig(config: AnalyticsConfig): void {
    this.setItem(ANALYTICS_KEY, config);
  }

  // --- Leads ---
  getLeads(): SponsorshipLead[] {
    return this.getItem<SponsorshipLead[]>(LEADS_KEY, []);
  }

  saveLead(lead: Omit<SponsorshipLead, 'id' | 'createdAt' | 'status'>): SponsorshipLead {
    const leads = this.getLeads();
    const newLead: SponsorshipLead = { ...lead, id: `lead_${Date.now()}`, status: 'new', createdAt: new Date().toISOString() };
    leads.unshift(newLead);
    this.setItem(LEADS_KEY, leads);

    if (isSupabaseConfigured() && supabase) {
      void Promise.resolve(
        supabase.from('package_orders').upsert({
          id: newLead.id,
          customer_name: newLead.name,
          customer_email: newLead.email,
          plan_id: newLead.tier?.toLowerCase() || 'inquiry',
          plan_name: newLead.company || 'Direct Inquiry',
          billing_interval: 'annual',
          team_seats: 1,
          price_formatted: '$0',
          status: 'pending',
          notes: newLead.message,
          created_at: newLead.createdAt,
          updated_at: newLead.createdAt,
        })
      ).catch(() => {});
    }

    return newLead;
  }

  updateLeadStatus(id: string, status: SponsorshipLead['status']): void {
    this.setItem(LEADS_KEY, this.getLeads().map((l) => (l.id === id ? { ...l, status } : l)));
  }

  deleteLead(id: string): void {
    this.setItem(LEADS_KEY, this.getLeads().filter((l) => l.id !== id));
  }

  // --- Packages & Pricing Plans (Admin Configurable) ---
  getPackages(): PricingPlan[] {
    return this.getItem<PricingPlan[]>(PACKAGES_KEY, DEFAULT_PACKAGES);
  }

  async fetchPackagesFromSupabase(): Promise<PricingPlan[]> {
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('packages')
          .select('*')
          .order('sort_order', { ascending: true });

        if (!error && Array.isArray(data) && data.length > 0) {
          const mapped: PricingPlan[] = data.map((row: any) => ({
            id: row.id,
            name: row.name,
            tagline: row.tagline || '',
            priceMonthly: Number(row.price_monthly ?? 0),
            priceAnnual: Number(row.price_annual ?? 0),
            annualBilledTotal: Number(row.annual_billed_total ?? 0),
            highlighted: Boolean(row.highlighted),
            popularBadge: row.popular_badge || undefined,
            ctaLabel: row.cta_label || 'Get Started',
            features: Array.isArray(row.features) ? row.features : [],
            limits: row.limits || {},
            isActive: row.is_active !== false,
            sortOrder: Number(row.sort_order ?? 0),
          }));
          this.setItem(PACKAGES_KEY, mapped);
          return mapped;
        }
      } catch (err) {
        console.warn('Failed to fetch packages from Supabase:', err);
      }
    }
    return this.getPackages();
  }

  savePackage(pkg: PricingPlan): void {
    const packages = this.getPackages();
    const index = packages.findIndex((p) => p.id === pkg.id);
    if (index >= 0) {
      packages[index] = pkg;
    } else {
      packages.push(pkg);
    }
    this.setItem(PACKAGES_KEY, packages);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('packages').upsert({
          id: pkg.id,
          name: pkg.name,
          tagline: pkg.tagline,
          price_monthly: pkg.priceMonthly,
          price_annual: pkg.priceAnnual,
          annual_billed_total: pkg.annualBilledTotal,
          highlighted: Boolean(pkg.highlighted),
          popular_badge: pkg.popularBadge || null,
          cta_label: pkg.ctaLabel || 'Get Started',
          features: pkg.features,
          limits: pkg.limits,
          is_active: pkg.isActive !== false,
          sort_order: pkg.sortOrder || 0,
          updated_at: new Date().toISOString(),
        })
      );
    }
  }

  deletePackage(id: string): void {
    this.setItem(PACKAGES_KEY, this.getPackages().filter((p) => p.id !== id));
    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(supabase.from('packages').delete().eq('id', id));
    }
  }

  resetPackagesToDefault(): void {
    this.setItem(PACKAGES_KEY, DEFAULT_PACKAGES);
  }

  // --- License Codes & Team Redemption ---
  getDeletedCodes(): string[] {
    return this.getItem<string[]>(DELETED_CODES_KEY, []);
  }

  markCodeAsDeleted(id: string, code?: string): void {
    const list = this.getDeletedCodes();
    const toAdd = [id];
    if (code) toAdd.push(code.toUpperCase());
    const updated = Array.from(new Set([...list, ...toAdd]));
    this.setItem(DELETED_CODES_KEY, updated);
  }

  getLicenseCodes(): LicenseCode[] {
    const raw = this.getItem<LicenseCode[]>(CODES_KEY, []);
    const deleted = new Set(this.getDeletedCodes());
    if (deleted.size === 0) return raw;
    return raw.filter((c) => !deleted.has(c.id) && !deleted.has(c.code.toUpperCase()));
  }

  async syncLicenseCodesFromSupabase(): Promise<LicenseCode[]> {
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('license_codes')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          const deleted = new Set(this.getDeletedCodes());
          const syncedCodes: LicenseCode[] = data
            .map((item: any) => {
              let durationDays: number | undefined;
              const match = item.notes?.match(/\[duration:(\d+)d\]/);
              if (match) durationDays = parseInt(match[1], 10);
              return {
                id: item.id,
                code: item.code,
                tier: (item.tier as UserTier) || 'pro',
                durationDays,
                duration: (durationDays === 7 ? '7_days' : durationDays === 365 ? '1_year' : durationDays === 0 ? 'lifetime' : '1_month') as LicenseDuration,
                maxUses: item.max_uses,
                usedCount: item.used_count || 0,
                usedByEmails: item.used_by_emails || [],
                customerEmail: item.customer_email || undefined,
                customerName: item.customer_name || undefined,
                notes: item.notes || undefined,
                isActive: item.is_active !== false,
                expiresAt: item.expires_at || undefined,
                createdAt: item.created_at || new Date().toISOString(),
              };
            })
            .filter((c) => !deleted.has(c.id) && !deleted.has(c.code.toUpperCase()));

          this.setItem(CODES_KEY, syncedCodes);
          return syncedCodes;
        }
      } catch (err) {
        console.warn('Could not sync license codes from Supabase:', err);
      }
    }
    return this.getLicenseCodes();
  }

  createLicenseCode(data: Omit<LicenseCode, 'id' | 'createdAt' | 'usedCount' | 'usedByEmails'>): LicenseCode {
    const codes = this.getLicenseCodes();

    let durationDays = data.durationDays;
    if (durationDays === undefined) {
      if (data.duration === '7_days') durationDays = 7;
      else if (data.duration === '1_month') durationDays = 30;
      else if (data.duration === '1_year') durationDays = 365;
      else if (data.duration === 'lifetime') durationDays = 0;
      else durationDays = 30;
    }

    const duration = data.duration || (durationDays === 365 ? '1_year' : durationDays === 7 ? '7_days' : durationDays === 0 ? 'lifetime' : '1_month');

    // Embed [duration:Xd] tag in notes so it persists in Supabase's notes column
    let notes = data.notes?.trim() || '';
    if (!notes.includes('[duration:')) {
      notes = `[duration:${durationDays}d] ${notes}`.trim();
    }

    const newCode: LicenseCode = {
      ...data,
      id: `lic_${Date.now()}`,
      code: data.code.trim().toUpperCase(),
      duration,
      durationDays,
      notes,
      usedCount: 0,
      usedByEmails: [],
      createdAt: new Date().toISOString(),
    };

    // If it was previously marked deleted, unmark it
    const deleted = this.getDeletedCodes();
    if (deleted.includes(newCode.id) || deleted.includes(newCode.code)) {
      this.setItem(DELETED_CODES_KEY, deleted.filter((d) => d !== newCode.id && d !== newCode.code));
    }

    codes.unshift(newCode);
    this.setItem(CODES_KEY, codes);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('license_codes').insert({
          id: newCode.id,
          code: newCode.code,
          tier: newCode.tier,
          max_uses: newCode.maxUses,
          used_count: 0,
          used_by_emails: [],
          duration_days: newCode.durationDays ?? 0,
          customer_email: newCode.customerEmail || null,
          customer_name: newCode.customerName || null,
          notes: newCode.notes || null,
          is_active: newCode.isActive,
          expires_at: newCode.expiresAt || null,
        })
      );
    }

    return newCode;
  }

  updateLicenseCode(id: string, updates: Partial<LicenseCode>): void {
    const codes = this.getLicenseCodes().map((c) => (c.id === id ? { ...c, ...updates } : c));
    this.setItem(CODES_KEY, codes);

    const found = codes.find((c) => c.id === id);

    // If deactivated, revoke active session & demote users on this device immediately
    if (found && updates.isActive === false) {
      const activeSession = this.getActiveLicenseSession();
      if (activeSession && activeSession.code.toUpperCase() === found.code.toUpperCase()) {
        this.clearActiveLicenseSession();
      }
      const current = this.getCurrentUser();
      if (current && current.activeRedeemedCode?.toUpperCase() === found.code.toUpperCase() && current.role !== 'admin') {
        current.tier = 'free';
        current.tierExpiresAt = null;
        current.activeRedeemedCode = null;
        this.setItem(CURRENT_USER_KEY, current);
        this.updateUserTier(current.id, 'free', null);
      }
    }

    if (isSupabaseConfigured() && supabase && found) {
      syncToSupabase(
        (async () => {
          if (id) await supabase.from('license_codes').update({
            is_active: found.isActive,
            max_uses: found.maxUses,
            notes: found.notes,
            tier: found.tier,
            duration_days: found.durationDays ?? 0,
            used_count: found.usedCount,
            used_by_emails: found.usedByEmails,
          }).eq('id', id);
          if (found.code) await supabase.from('license_codes').update({
            is_active: found.isActive,
            max_uses: found.maxUses,
            notes: found.notes,
            tier: found.tier,
            duration_days: found.durationDays ?? 0,
            used_count: found.usedCount,
            used_by_emails: found.usedByEmails,
          }).eq('code', found.code);
        })()
      );
    }
  }

  deleteLicenseCode(id: string): void {
    const codes = this.getLicenseCodes();
    const target = codes.find((c) => c.id === id);
    this.markCodeAsDeleted(id, target?.code);

    const remaining = codes.filter((c) => c.id !== id && (!target || c.code.toUpperCase() !== target.code.toUpperCase()));
    this.setItem(CODES_KEY, remaining);

    if (target) {
      const activeSession = this.getActiveLicenseSession();
      if (activeSession && activeSession.code.toUpperCase() === target.code.toUpperCase()) {
        this.clearActiveLicenseSession();
      }
      const current = this.getCurrentUser();
      if (current && current.activeRedeemedCode?.toUpperCase() === target.code.toUpperCase() && current.role !== 'admin') {
        current.tier = 'free';
        current.tierExpiresAt = null;
        current.activeRedeemedCode = null;
        this.setItem(CURRENT_USER_KEY, current);
        this.updateUserTier(current.id, 'free', null);
      }
    }

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        (async () => {
          if (id) await supabase.from('license_codes').delete().eq('id', id);
          if (target?.code) await supabase.from('license_codes').delete().eq('code', target.code);
        })()
      );
    }
  }

  async deleteLicenseCodeAsync(id: string): Promise<boolean> {
    const codes = this.getLicenseCodes();
    const target = codes.find((c) => c.id === id);
    this.markCodeAsDeleted(id, target?.code);

    const remaining = codes.filter((c) => c.id !== id && (!target || c.code.toUpperCase() !== target.code.toUpperCase()));
    this.setItem(CODES_KEY, remaining);

    if (target) {
      const activeSession = this.getActiveLicenseSession();
      if (activeSession && activeSession.code.toUpperCase() === target.code.toUpperCase()) {
        this.clearActiveLicenseSession();
      }
      const current = this.getCurrentUser();
      if (current && current.activeRedeemedCode?.toUpperCase() === target.code.toUpperCase() && current.role !== 'admin') {
        current.tier = 'free';
        current.tierExpiresAt = null;
        current.activeRedeemedCode = null;
        this.setItem(CURRENT_USER_KEY, current);
        this.updateUserTier(current.id, 'free', null);
      }
    }

    if (isSupabaseConfigured() && supabase) {
      try {
        if (id) {
          await supabase.from('license_codes').delete().eq('id', id);
        }
        if (target?.code) {
          await supabase.from('license_codes').delete().eq('code', target.code);
        }
      } catch (err) {
        console.warn('Failed to delete license code from Supabase:', err);
      }
    }
    return true;
  }

  redeemLicenseCode(codeStr: string, userEmail?: string): {
    success: boolean;
    tier?: UserTier;
    error?: string;
    isTeamCode?: boolean;
    remainingUses?: number;
    codeRecord?: LicenseCode;
    durationDays?: number;
    tierExpiresAt?: string | null;
  } {
    const cleanCode = codeStr.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, error: 'License key cannot be empty.' };
    }

    const codes = this.getLicenseCodes();
    const found = codes.find((c) => c.code.toUpperCase() === cleanCode);

    if (!found) {
      return { success: false, error: 'Invalid license key. Please check your activation code or contact support.' };
    }

    if (found.isActive === false || !found.isActive) {
      return { success: false, error: 'This license key has been deactivated or revoked.' };
    }

    if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
      return { success: false, error: 'This license key has expired.' };
    }

    // Determine the duration of the granted tier
    let durationDays = found.durationDays;
    if (durationDays === undefined) {
      if (found.duration === '7_days') durationDays = 7;
      else if (found.duration === '1_month') durationDays = 30;
      else if (found.duration === '1_year') durationDays = 365;
      else if (found.duration === 'lifetime') durationDays = 0;
      else {
        const match = found.notes?.match(/\[duration:(\d+)d\]/);
        durationDays = match ? parseInt(match[1], 10) : 30;
      }
    }

    const tierExpiresAt = durationDays > 0
      ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    if (found.usedCount >= found.maxUses) {
      // Check if user already claimed this specific team code
      const email = userEmail?.trim().toLowerCase() || '';
      if (email && found.usedByEmails && found.usedByEmails.map((e) => e.toLowerCase()).includes(email)) {
        return {
          success: true,
          tier: found.tier,
          isTeamCode: found.maxUses > 1,
          remainingUses: Math.max(0, found.maxUses - found.usedCount),
          codeRecord: found,
          durationDays,
          tierExpiresAt,
        };
      }
      return {
        success: false,
        error: found.maxUses === 1
          ? 'This single-use license key has already been redeemed.'
          : `All ${found.maxUses} seats on this team license code have already been claimed.`,
      };
    }

    // Check if user already claimed this specific team code
    const email = userEmail?.trim().toLowerCase() || '';
    if (email && found.usedByEmails && found.usedByEmails.map((e) => e.toLowerCase()).includes(email)) {
      this.saveActiveLicenseSession({
        code: cleanCode,
        tier: found.tier,
        tierExpiresAt,
        activatedAt: new Date().toISOString(),
        email: userEmail,
      });
      return {
        success: true,
        tier: found.tier,
        isTeamCode: found.maxUses > 1,
        remainingUses: found.maxUses - found.usedCount,
        codeRecord: found,
        durationDays,
        tierExpiresAt,
      };
    }

    // Claim seat
    const updatedCount = found.usedCount + 1;
    const updatedEmails = email ? [...(found.usedByEmails || []), email] : (found.usedByEmails || []);
    const remaining = found.maxUses - updatedCount;

    this.updateLicenseCode(found.id, {
      usedCount: updatedCount,
      usedByEmails: updatedEmails,
    });

    this.saveActiveLicenseSession({
      code: cleanCode,
      tier: found.tier,
      tierExpiresAt,
      activatedAt: new Date().toISOString(),
      email: userEmail,
    });

    return {
      success: true,
      tier: found.tier,
      isTeamCode: found.maxUses > 1,
      remainingUses: remaining,
      codeRecord: { ...found, usedCount: updatedCount, usedByEmails: updatedEmails },
      durationDays,
      tierExpiresAt,
    };
  }

  // --- Package Purchase Orders (CRM) ---
  getPackageOrders(): PackageOrder[] {
    return this.getItem<PackageOrder[]>(ORDERS_KEY, []);
  }

  savePackageOrder(order: Omit<PackageOrder, 'id' | 'createdAt' | 'status'>): PackageOrder {
    const orders = this.getPackageOrders();
    const newOrder: PackageOrder = {
      ...order,
      id: `ord_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);
    this.setItem(ORDERS_KEY, orders);

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase.from('package_orders').insert({
          id: newOrder.id,
          customer_name: newOrder.name,
          customer_email: newOrder.email,
          phone_or_whatsapp: newOrder.phoneOrWhatsapp || null,
          plan_id: newOrder.planId,
          plan_name: newOrder.planName,
          billing_interval: newOrder.interval,
          team_seats: newOrder.teamSeats || 1,
          price_formatted: newOrder.priceFormatted,
          notes: newOrder.notes || null,
          status: newOrder.status,
        })
      );
    }

    return newOrder;
  }

  updatePackageOrderStatus(id: string, status: PackageOrderStatus, issuedCode?: string): void {
    const orders = this.getPackageOrders();
    const target = orders.find((o) => o.id === id);
    if (!target) return;

    const finalIssuedCode = issuedCode || target.issuedCode;
    const updatedOrders = orders.map((o) =>
      o.id === id ? { ...o, status, ...(finalIssuedCode ? { issuedCode: finalIssuedCode } : {}) } : o
    );
    this.setItem(ORDERS_KEY, updatedOrders);

    // Synchronize license codes and profile permissions
    if (finalIssuedCode) {
      const codeRecord = this.getLicenseCodes().find(
        (c) => c.code.toUpperCase() === finalIssuedCode.toUpperCase()
      );

      if (status === 'cancelled') {
        // Deactivate license code
        if (codeRecord) {
          this.updateLicenseCode(codeRecord.id, { isActive: false });
        }
        // Demote customer profile to free
        if (target.email) {
          const userRecord = this.getUsers().find((u) => u.email.toLowerCase() === target.email.toLowerCase());
          if (userRecord && userRecord.role !== 'admin') {
            this.updateUserTier(userRecord.id, 'free');
          }
        }
      } else if (status === 'code_issued' || status === 'completed') {
        // Activate license code
        if (codeRecord) {
          this.updateLicenseCode(codeRecord.id, { isActive: true });
        }
        // If completed, upgrade customer profile to requested tier
        if (status === 'completed' && target.email) {
          const userRecord = this.getUsers().find((u) => u.email.toLowerCase() === target.email.toLowerCase());
          const targetTier = target.planId === 'enterprise' ? 'enterprise' : 'pro';
          if (userRecord && userRecord.role !== 'admin') {
            this.updateUserTier(userRecord.id, targetTier);
          }
        }
      }
    }

    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(
        supabase
          .from('package_orders')
          .update({
            status,
            ...(finalIssuedCode ? { issued_code: finalIssuedCode } : {}),
            updated_at: new Date().toISOString(),
          })
          .eq('id', id)
      );

      if (finalIssuedCode) {
        if (status === 'cancelled') {
          syncToSupabase(
            supabase
              .from('license_codes')
              .update({ is_active: false })
              .eq('code', finalIssuedCode.toUpperCase())
          );
          if (target.email) {
            syncToSupabase(
              supabase
                .from('profiles')
                .update({ tier: 'free', updated_at: new Date().toISOString() })
                .eq('email', target.email.toLowerCase())
            );
          }
        } else if (status === 'code_issued' || status === 'completed') {
          syncToSupabase(
            supabase
              .from('license_codes')
              .update({ is_active: true })
              .eq('code', finalIssuedCode.toUpperCase())
          );
          if (status === 'completed' && target.email) {
            const targetTier = target.planId === 'enterprise' ? 'enterprise' : 'pro';
            syncToSupabase(
              supabase
                .from('profiles')
                .update({ tier: targetTier, updated_at: new Date().toISOString() })
                .eq('email', target.email.toLowerCase())
            );
          }
        }
      }
    }
  }

  deletePackageOrder(id: string): void {
    this.setItem(ORDERS_KEY, this.getPackageOrders().filter((o) => o.id !== id));
    if (isSupabaseConfigured() && supabase) {
      syncToSupabase(supabase.from('package_orders').delete().eq('id', id));
    }
  }
}

export const db = new DatabaseService();
