import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface OrderableDish {
  readonly id: string;
  readonly name: string;
  readonly pricePkr: number;
  readonly categoryLabel?: string;
  readonly portionNote?: string;
  readonly imageSrc?: string;
  readonly imageAlt?: string;
}

export interface OrderTrayItem {
  readonly dish: OrderableDish;
  readonly quantity: number;
}

export interface FlyingCartItem {
  readonly id: string;
  readonly startX: number;
  readonly startY: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly imageSrc?: string;
}

interface OrderTrayContextValue {
  readonly items: readonly OrderTrayItem[];
  readonly totalCount: number;
  readonly quantitiesById: Readonly<Record<string, number>>;
  readonly isOpen: boolean;
  readonly flyingItems: readonly FlyingCartItem[];
  readonly trayPulseTick: number;
  readonly openTray: () => void;
  readonly closeTray: () => void;
  readonly addToTray: (dish: OrderableDish, sourceEl?: HTMLElement | null) => void;
  readonly completeFlyingItem: (flyingId: string) => void;
  readonly updateQuantity: (dishId: string, delta: number) => void;
  readonly removeItem: (dishId: string) => void;
  readonly clearTray: () => void;
}

const STORAGE_KEY = 'anzaar_order_tray_v1';
const MAX_ITEM_QUANTITY = 99;

function isValidDish(dish: unknown): dish is OrderableDish {
  if (!dish || typeof dish !== 'object') return false;
  const candidate = dish as Partial<OrderableDish>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.pricePkr === 'number' &&
    Number.isFinite(candidate.pricePkr) &&
    candidate.pricePkr >= 0
  );
}

function loadStoredItems(): readonly OrderTrayItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sanitized: OrderTrayItem[] = [];
    const seenIds = new Set<string>();
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<OrderTrayItem>;
      if (!isValidDish(item.dish)) continue;
      const qty =
        typeof item.quantity === 'number' && Number.isFinite(item.quantity)
          ? Math.min(MAX_ITEM_QUANTITY, Math.trunc(item.quantity))
          : 0;
      if (qty <= 0) continue;
      const normalizedId = item.dish.id.trim();
      if (seenIds.has(normalizedId)) continue;
      seenIds.add(normalizedId);
      sanitized.push({
        dish: {
          ...item.dish,
          id: normalizedId,
          name: item.dish.name.trim(),
          pricePkr: Math.round(item.dish.pricePkr),
        },
        quantity: qty,
      });
    }
    return sanitized;
  } catch {
    return [];
  }
}

const OrderTrayContext = createContext<OrderTrayContextValue | null>(null);

export function OrderTrayProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<readonly OrderTrayItem[]>(loadStoredItems);
  const [isOpen, setIsOpen] = useState(false);
  const [flyingItems, setFlyingItems] = useState<readonly FlyingCartItem[]>([]);
  const [trayPulseTick, setTrayPulseTick] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private browsing errors cleanly.
    }
  }, [items]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const quantitiesById = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) {
      map[item.dish.id] = item.quantity;
    }
    return map;
  }, [items]);

  const openTray = useCallback(() => setIsOpen(true), []);
  const closeTray = useCallback(() => setIsOpen(false), []);

  const completeFlyingItem = useCallback((flyingId: string) => {
    setFlyingItems((prev) => {
      const exists = prev.some((entry) => entry.id === flyingId);
      if (!exists) return prev;
      return prev.filter((entry) => entry.id !== flyingId);
    });
    setTrayPulseTick((tick) => tick + 1);
  }, []);

  const addToTray = useCallback(
    (dish: OrderableDish, sourceEl?: HTMLElement | null) => {
      if (!isValidDish(dish)) return;
      const normalizedId = dish.id.trim();
      const normalizedDish: OrderableDish = {
        ...dish,
        id: normalizedId,
        name: dish.name.trim(),
        pricePkr: Math.round(dish.pricePkr),
      };

      setItems((prev) => {
        const existing = prev.find((entry) => entry.dish.id === normalizedId);
        if (existing) {
          return prev.map((entry) =>
            entry.dish.id === normalizedId
              ? {
                  ...entry,
                  quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + 1),
                }
              : entry
          );
        }
        return [...prev, { dish: normalizedDish, quantity: 1 }];
      });

      if (
        typeof window !== 'undefined' &&
        sourceEl &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const targetEl = Array.from(
          document.querySelectorAll<HTMLElement>('[data-order-tray-trigger="true"]')
        ).find((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });

        if (targetEl) {
          const startRect = sourceEl.getBoundingClientRect();
          const targetRect = targetEl.getBoundingClientRect();
          const token: FlyingCartItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            startX: startRect.left + startRect.width / 2,
            startY: startRect.top + startRect.height / 2,
            targetX: targetRect.left + targetRect.width / 2,
            targetY: targetRect.top + targetRect.height / 2,
            imageSrc: normalizedDish.imageSrc,
          };
          setFlyingItems((prev) => [...prev.slice(-5), token]);
        }
      }
    },
    []
  );

  const updateQuantity = useCallback((dishId: string, delta: number) => {
    if (!dishId || !Number.isFinite(delta)) return;
    const intDelta = Math.trunc(delta);
    if (intDelta === 0) return;

    setItems((prev) =>
      prev
        .map((entry) =>
          entry.dish.id === dishId
            ? {
                ...entry,
                quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + intDelta),
              }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((dishId: string) => {
    setItems((prev) => prev.filter((entry) => entry.dish.id !== dishId));
  }, []);

  const clearTray = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<OrderTrayContextValue>(
    () => ({
      items,
      totalCount,
      quantitiesById,
      isOpen,
      flyingItems,
      trayPulseTick,
      openTray,
      closeTray,
      addToTray,
      completeFlyingItem,
      updateQuantity,
      removeItem,
      clearTray,
    }),
    [
      items,
      totalCount,
      quantitiesById,
      isOpen,
      flyingItems,
      trayPulseTick,
      openTray,
      closeTray,
      addToTray,
      completeFlyingItem,
      updateQuantity,
      removeItem,
      clearTray,
    ]
  );

  return (
    <OrderTrayContext.Provider value={value}>
      {children}
    </OrderTrayContext.Provider>
  );
}

export function useOrderTray(): OrderTrayContextValue {
  const ctx = useContext(OrderTrayContext);
  if (!ctx) {
    throw new Error('useOrderTray must be used inside an OrderTrayProvider');
  }
  return ctx;
}
