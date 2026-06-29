import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://hblskrxmacmriukxeilu.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhibHNrcnhtYWNtcml1a3hlaWx1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxODk4NzAsImV4cCI6MjA5Nzc2NTg3MH0.nx3KOcCGErlqi_Av5ku2tDyTdBwY28R369BmnwTox7k'
);

const CATEGORIES = [
  'Produce',
  'Dairy',
  'Meat',
  'Frozen',
  'Household',
  'Snacks',
  'Other',
];
const CATEGORY_EMOJI: Record<string, string> = {
  Produce: '🥦',
  Dairy: '🧀',
  Meat: '🥩',
  Frozen: '🧊',
  Household: '🧹',
  Snacks: '🍿',
  Other: '🛒',
};

const DEFAULT_STORES = [
  'Walmart',
  'Aldi',
  'Wegmans',
  'Dollar General',
  'Target',
  'Dollar Tree',
  "Lowe's",
  "Sam's Club",
  'Amazon',
];

const STORE_CONFIG: Record<string, { gradient: string; shadow: string }> = {
  Walmart: {
    gradient: 'linear-gradient(135deg, #0071ce 0%, #00a3e0 100%)',
    shadow: 'rgba(0,113,206,0.35)',
  },
  Aldi: {
    gradient: 'linear-gradient(135deg, #cc0000 0%, #ff4444 100%)',
    shadow: 'rgba(204,0,0,0.35)',
  },
  Wegmans: {
    gradient: 'linear-gradient(135deg, #005a2d 0%, #00a854 100%)',
    shadow: 'rgba(0,90,45,0.35)',
  },
  'Dollar General': {
    gradient: 'linear-gradient(135deg, #8b6914 0%, #ffc220 100%)',
    shadow: 'rgba(139,105,20,0.35)',
  },
  Target: {
    gradient: 'linear-gradient(135deg, #990000 0%, #e63946 100%)',
    shadow: 'rgba(153,0,0,0.35)',
  },
  'Dollar Tree': {
    gradient: 'linear-gradient(135deg, #1a6b1a 0%, #52b788 100%)',
    shadow: 'rgba(26,107,26,0.35)',
  },
  "Lowe's": {
    gradient: 'linear-gradient(135deg, #003570 0%, #1565c0 100%)',
    shadow: 'rgba(0,53,112,0.35)',
  },
  "Sam's Club": {
    gradient: 'linear-gradient(135deg, #004f7a 0%, #0099cc 100%)',
    shadow: 'rgba(0,79,122,0.35)',
  },
  Amazon: {
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #ff9900 100%)',
    shadow: 'rgba(255,153,0,0.35)',
  },
};

const CUSTOM_STORE_GRADIENT =
  'linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)';
const CUSTOM_STORE_SHADOW = 'rgba(124,58,237,0.35)';

const EMPTY_QUIPS = [
  "You're all set, nothing to grab.",
  'Shelves looking good from here.',
  'Nope, nothing. Go enjoy your day.',
  "Cart's empty. Wallet's happy.",
  'Nothing on the list. Suspicious.',
];

const BUBBLE_LAYOUTS: Array<
  Array<{
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
    size: number;
    opacity: number;
  }>
> = [
  [
    { top: '-20px', right: '-20px', size: 90, opacity: 0.12 },
    { bottom: '-25px', left: '-15px', size: 100, opacity: 0.08 },
  ],
  [
    { top: '-15px', left: '-15px', size: 80, opacity: 0.12 },
    { bottom: '-20px', right: '-10px', size: 95, opacity: 0.08 },
  ],
  [
    { top: '-10px', right: '-25px', size: 100, opacity: 0.1 },
    { bottom: '-15px', left: '-20px', size: 80, opacity: 0.1 },
    { top: '40%', right: '-10px', size: 50, opacity: 0.07 },
  ],
  [
    { top: '-25px', left: '30%', size: 85, opacity: 0.1 },
    { bottom: '-20px', right: '-15px', size: 90, opacity: 0.09 },
  ],
  [
    { top: '-15px', right: '-10px', size: 70, opacity: 0.12 },
    { bottom: '-30px', left: '-20px', size: 110, opacity: 0.07 },
    { top: '20%', left: '-5px', size: 45, opacity: 0.08 },
  ],
  [
    { bottom: '-10px', right: '-20px', size: 95, opacity: 0.11 },
    { top: '-20px', left: '-10px', size: 75, opacity: 0.09 },
  ],
  [
    { top: '-20px', right: '-15px', size: 85, opacity: 0.1 },
    { bottom: '-25px', left: '-25px', size: 105, opacity: 0.08 },
    { top: '50%', right: '10px', size: 40, opacity: 0.07 },
  ],
  [
    { top: '-10px', left: '-20px', size: 90, opacity: 0.11 },
    { bottom: '-20px', right: '-10px', size: 80, opacity: 0.09 },
  ],
  [
    { top: '-15px', right: '-15px', size: 85, opacity: 0.1 },
    { bottom: '-20px', left: '-10px', size: 95, opacity: 0.08 },
  ],
];

type Item = {
  id: string;
  name: string;
  category: string;
  checked: boolean;
  added_by: string;
  store: string;
  checked_at: string | null;
  quantity: number;
  note: string | null;
};

type Store = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
};

type CustomStore = {
  id: string;
  name: string;
};

function SwipeableItem({
  item,
  onGrab,
  onDelete,
  onEdit,
  gradient,
  shadow,
  currentUser,
}: {
  item: Item;
  onGrab: () => void;
  onDelete: () => void;
  onEdit: () => void;
  gradient: string;
  shadow: string;
  currentUser: string;
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [launching, setLaunching] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const triggered = useRef(false);
  const isSwiping = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const THRESHOLD = 80;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function handleTouchStart(e: TouchEvent) {
      startX.current = e.touches[0].clientX;
      startY.current = e.touches[0].clientY;
      triggered.current = false;
      isSwiping.current = true;
    }

    function handleTouchMove(e: TouchEvent) {
      if (!isSwiping.current) return;
      const dx = e.touches[0].clientX - startX.current;
      const dy = Math.abs(e.touches[0].clientY - startY.current);
      if (dy > 15 && dy > Math.abs(dx)) {
        isSwiping.current = false;
        setOffsetX(0);
        offsetRef.current = 0;
        return;
      }
      if (dx > 0) {
        e.preventDefault();
        const val = Math.min(dx, 300);
        offsetRef.current = val;
        setOffsetX(val);
      }
    }

    function handleTouchEnd() {
      isSwiping.current = false;
      if (offsetRef.current > THRESHOLD && !triggered.current) {
        triggered.current = true;
        setLaunching(true);
        setOffsetX(400);
        offsetRef.current = 400;
        setTimeout(() => {
          onGrab();
          setLaunching(false);
          setOffsetX(0);
          offsetRef.current = 0;
          triggered.current = false;
        }, 700);
      } else {
        setOffsetX(0);
        offsetRef.current = 0;
      }
    }

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onGrab]);

  const progress = Math.min(offsetX / THRESHOLD, 1);

  function tapGrab() {
    if (triggered.current) return;
    triggered.current = true;
    setLaunching(true);
    setOffsetX(400);
    setTimeout(() => {
      onGrab();
      setLaunching(false);
      setOffsetX(0);
      triggered.current = false;
    }, 700);
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative' as const,
        overflow: 'hidden' as const,
        borderRadius: 16,
        marginBottom: 8,
      }}
    >
      <div
        style={{
          position: 'absolute' as const,
          inset: 0,
          borderRadius: 16,
          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 20,
          opacity: Math.min(progress * 1.5, 1),
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: 'white' }}>
          🛒 Grabbed!
        </span>
      </div>

      {launching && (
        <div
          style={{
            position: 'absolute' as const,
            zIndex: 10,
            left: '40%',
            top: '20%',
            fontSize: 28,
            pointerEvents: 'none' as const,
            animation: 'cartFly 0.7s ease-in forwards',
          }}
        >
          🛒
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 16px',
          background: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          transform: `translateX(${offsetX}px)`,
          transition: isSwiping.current
            ? 'none'
            : 'transform 0.4s cubic-bezier(0.34, 1.2, 0.64, 1)',
          position: 'relative' as const,
          zIndex: 1,
          userSelect: 'none' as const,
        }}
      >
        <div
          onClick={tapGrab}
          style={{
            width: 26,
            height: 26,
            borderRadius: 9,
            background: progress > 0.5 ? '#22c55e' : gradient,
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 2px 8px ${shadow}`,
            transition: 'background 0.2s',
          }}
        >
          {progress > 0.5 && (
            <span style={{ color: 'white', fontSize: 12, fontWeight: 700 }}>
              ✓
            </span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap' as const,
            }}
          >
            {item.quantity > 1 && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#f97316',
                  background: '#fff7ed',
                  padding: '2px 7px',
                  borderRadius: 8,
                }}
              >
                ×{item.quantity}
              </span>
            )}
            <p
              style={{
                margin: 0,
                fontSize: 16,
                color: '#1c1917',
                fontWeight: 500,
              }}
            >
              {item.name}
            </p>
          </div>
          {item.note && (
            <p
              style={{
                margin: '3px 0 0',
                fontSize: 12,
                color: '#a89f96',
                fontStyle: 'italic',
              }}
            >
              📝 {item.note}
            </p>
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 3,
            }}
          >
            <p style={{ margin: 0, fontSize: 11, color: '#c4bdb8' }}>
              swipe right to grab
            </p>
            <span
              style={{
                fontSize: 11,
                color: item.added_by === currentUser ? '#14b8a6' : '#f97316',
                fontWeight: 600,
              }}
            >
              {item.added_by === currentUser ? '· you' : `· ${item.added_by}`}
            </span>
          </div>
        </div>

        <button
          onClick={onEdit}
          style={{
            background: 'none',
            border: 'none',
            color: '#c4bdb8',
            cursor: 'pointer',
            fontSize: 16,
            padding: '4px',
            lineHeight: 1,
          }}
        >
          ✏️
        </button>
        <button
          onClick={onDelete}
          style={{
            background: 'none',
            border: 'none',
            color: '#d6d0cb',
            cursor: 'pointer',
            fontSize: 22,
            padding: 0,
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>

      <style>{`
        @keyframes cartFly {
          0%   { transform: translate(0,0) scale(1); opacity: 1; }
          50%  { transform: translate(50px,-30px) scale(1.3); opacity: 1; }
          100% { transform: translate(120px,-70px) scale(0.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [customStores, setCustomStores] = useState<CustomStore[]>([]);
  const [activeStore, setActiveStore] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [newItem, setNewItem] = useState('');
  const [newCategory, setNewCategory] = useState('Other');
  const [newStore, setNewStore] = useState('Walmart');
  const [newQty, setNewQty] = useState(1);
  const [newNote, setNewNote] = useState('');
  const [newStoreName, setNewStoreName] = useState('');
  const [nearbyStore, setNearbyStore] = useState<Store | null>(null);
  const [notified, setNotified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [quip] = useState(
    () => EMPTY_QUIPS[Math.floor(Math.random() * EMPTY_QUIPS.length)]
  );

  useEffect(() => {
    const saved = localStorage.getItem('whatagain_user');
    if (saved) setCurrentUser(saved);
  }, []);

  function selectUser(name: string) {
    localStorage.setItem('whatagain_user', name);
    setCurrentUser(name);
  }

  async function fetchItems() {
    const { data } = await supabase
      .from('items')
      .select('*')
      .order('created_at');
    if (data) setItems(data);
    setLoading(false);
  }

  async function fetchStores() {
    const { data } = await supabase.from('stores').select('*');
    if (data) setStores(data);
  }

  async function fetchCustomStores() {
    const { data } = await supabase
      .from('custom_stores')
      .select('*')
      .order('created_at');
    if (data) setCustomStores(data);
  }

  async function cleanup24h() {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    await supabase
      .from('items')
      .delete()
      .eq('checked', true)
      .lt('checked_at', cutoff);
  }

  useEffect(() => {
    fetchItems();
    fetchStores();
    fetchCustomStores();
    cleanup24h();
    const channel = supabase
      .channel('items-all')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'items' },
        () => fetchItems()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (stores.length === 0) return;
    if (!navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const found = stores.find((s) => {
        if (!s.latitude && !s.longitude) return false;
        return (
          getDistance(latitude, longitude, s.latitude, s.longitude) <= s.radius
        );
      });
      if (found && !notified) {
        const name = found.name.includes('Walmart') ? 'Walmart' : found.name;
        setNearbyStore({ ...found, name });
        setNotified(true);
        setActiveStore(name);
        if (Notification.permission === 'granted') {
          new Notification(`You're near ${name}!`, {
            body: 'WhatAgain has your list ready.',
          });
        }
      }
      if (!found) {
        setNearbyStore(null);
        setNotified(false);
      }
    });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [stores, notified]);

  useEffect(() => {
    if (Notification.permission === 'default') Notification.requestPermission();
  }, []);

  async function addItem() {
    if (!newItem.trim() || !currentUser) return;
    const { error } = await supabase.from('items').insert({
      name: newItem.trim(),
      category: newCategory,
      store: newStore,
      added_by: currentUser,
      checked: false,
      checked_at: null,
      quantity: newQty,
      note: newNote.trim() || null,
    });
    if (!error) {
      setNewItem('');
      setNewQty(1);
      setNewNote('');
      setShowAdd(false);
      fetchItems();
    }
  }

  async function saveEdit() {
    if (!editItem) return;
    await supabase
      .from('items')
      .update({
        name: editItem.name,
        category: editItem.category,
        store: editItem.store,
        quantity: editItem.quantity,
        note: editItem.note,
      })
      .eq('id', editItem.id);
    setEditItem(null);
    fetchItems();
  }

  async function grabItem(item: Item) {
    await supabase
      .from('items')
      .update({ checked: true, checked_at: new Date().toISOString() })
      .eq('id', item.id);
    fetchItems();
  }

  async function ungrabItem(item: Item) {
    await supabase
      .from('items')
      .update({ checked: false, checked_at: null })
      .eq('id', item.id);
    fetchItems();
  }

  async function deleteItem(id: string) {
    await supabase.from('items').delete().eq('id', id);
    fetchItems();
  }

  async function clearGotIt() {
    const ids = items.filter((i) => i.checked).map((i) => i.id);
    if (ids.length) {
      await supabase.from('items').delete().in('id', ids);
      fetchItems();
    }
  }

  async function addCustomStore() {
    if (!newStoreName.trim()) return;
    await supabase.from('custom_stores').insert({ name: newStoreName.trim() });
    setNewStoreName('');
    setShowAddStore(false);
    fetchCustomStores();
  }

  function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const allStoreNames = [...DEFAULT_STORES, ...customStores.map((s) => s.name)];
  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  const storeCount = (name: string) => {
    if (name === 'Walmart')
      return unchecked.filter(
        (i) =>
          i.store === 'Walmart' ||
          i.store === 'Walmart (West Ridge)' ||
          i.store === 'Walmart (Peach St)'
      ).length;
    return unchecked.filter((i) => i.store === name).length;
  };

  const storeUnchecked = (name: string) => {
    if (name === 'Walmart')
      return unchecked.filter(
        (i) =>
          i.store === 'Walmart' ||
          i.store === 'Walmart (West Ridge)' ||
          i.store === 'Walmart (Peach St)'
      );
    return unchecked.filter((i) => i.store === name);
  };

  const storeChecked = (name: string) => {
    if (name === 'Walmart')
      return checked.filter(
        (i) =>
          i.store === 'Walmart' ||
          i.store === 'Walmart (West Ridge)' ||
          i.store === 'Walmart (Peach St)'
      );
    return checked.filter((i) => i.store === name);
  };

  const cfg = (name: string) =>
    STORE_CONFIG[name] || {
      gradient: CUSTOM_STORE_GRADIENT,
      shadow: CUSTOM_STORE_SHADOW,
    };

  const page: React.CSSProperties = {
    minHeight: '100vh',
    background:
      'linear-gradient(135deg, #f97316 0%, #fb923c 30%, #2dd4bf 70%, #14b8a6 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  };

  const bgBlobs = (
    <>
      <div
        style={{
          position: 'fixed' as const,
          top: -120,
          left: -80,
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.07)',
          pointerEvents: 'none' as const,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'fixed' as const,
          top: 60,
          right: -100,
          width: 280,
          height: 280,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          pointerEvents: 'none' as const,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'fixed' as const,
          bottom: 100,
          left: -60,
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
          pointerEvents: 'none' as const,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'fixed' as const,
          bottom: -80,
          right: -40,
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          pointerEvents: 'none' as const,
          zIndex: 0,
        }}
      />
    </>
  );

  const itemSheet = (mode: 'add' | 'edit') => {
    const isEdit = mode === 'edit' && editItem;
    return (
      <div
        style={{
          position: 'fixed' as const,
          inset: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.45)',
          backdropFilter: 'blur(6px)',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowAdd(false);
            setEditItem(null);
          }
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 480,
            background: '#fff',
            borderRadius: '28px 28px 0 0',
            padding: '28px 20px 44px',
            boxShadow: '0 -8px 40px rgba(0,0,0,0.15)',
            maxHeight: '90vh',
            overflowY: 'auto' as const,
          }}
        >
          <div
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              background: '#e8e3dd',
              margin: '0 auto 24px',
            }}
          />
          <p
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: '#1c1917',
              marginBottom: 24,
              letterSpacing: -0.5,
            }}
          >
            {isEdit ? 'Edit item' : 'Add an item'}
          </p>

          <input
            value={isEdit ? editItem!.name : newItem}
            onChange={(e) =>
              isEdit
                ? setEditItem({ ...editItem!, name: e.target.value })
                : setNewItem(e.target.value)
            }
            onKeyDown={(e) =>
              e.key === 'Enter' && (isEdit ? saveEdit() : addItem())
            }
            placeholder="What do you need?"
            autoFocus
            style={{
              width: '100%',
              padding: '15px 18px',
              borderRadius: 18,
              border: '1.5px solid #e8e3dd',
              background: '#faf9f7',
              color: '#1c1917',
              fontSize: 17,
              outline: 'none',
              marginBottom: 16,
              boxSizing: 'border-box' as const,
            }}
          />

          <input
            value={isEdit ? editItem!.note || '' : newNote}
            onChange={(e) =>
              isEdit
                ? setEditItem({ ...editItem!, note: e.target.value })
                : setNewNote(e.target.value)
            }
            placeholder="Add a note (optional) — e.g. get the organic one"
            style={{
              width: '100%',
              padding: '13px 18px',
              borderRadius: 18,
              border: '1.5px solid #e8e3dd',
              background: '#faf9f7',
              color: '#1c1917',
              fontSize: 14,
              outline: 'none',
              marginBottom: 20,
              boxSizing: 'border-box' as const,
            }}
          />

          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#b5ada6',
              textTransform: 'uppercase' as const,
              letterSpacing: 1.2,
              marginBottom: 10,
            }}
          >
            Quantity
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 20,
            }}
          >
            <button
              onClick={() =>
                isEdit
                  ? setEditItem({
                      ...editItem!,
                      quantity: Math.max(1, editItem!.quantity - 1),
                    })
                  : setNewQty((q) => Math.max(1, q - 1))
              }
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: 'none',
                background: '#f5f3f0',
                color: '#1c1917',
                fontSize: 22,
                cursor: 'pointer',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              −
            </button>
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: '#1c1917',
                minWidth: 32,
                textAlign: 'center' as const,
              }}
            >
              {isEdit ? editItem!.quantity : newQty}
            </span>
            <button
              onClick={() =>
                isEdit
                  ? setEditItem({
                      ...editItem!,
                      quantity: editItem!.quantity + 1,
                    })
                  : setNewQty((q) => q + 1)
              }
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #f97316, #14b8a6)',
                color: 'white',
                fontSize: 22,
                cursor: 'pointer',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              +
            </button>
          </div>

          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#b5ada6',
              textTransform: 'uppercase' as const,
              letterSpacing: 1.2,
              marginBottom: 10,
            }}
          >
            Store
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap' as const,
              gap: 8,
              marginBottom: 20,
            }}
          >
            {allStoreNames.map((name) => {
              const c = cfg(name);
              const active = isEdit
                ? editItem!.store === name
                : newStore === name;
              return (
                <button
                  key={name}
                  onClick={() =>
                    isEdit
                      ? setEditItem({ ...editItem!, store: name })
                      : setNewStore(name)
                  }
                  style={{
                    padding: '8px 15px',
                    borderRadius: 22,
                    cursor: 'pointer',
                    border: 'none',
                    background: active ? c.gradient : '#f5f3f0',
                    color: active ? '#fff' : '#78716c',
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    boxShadow: active ? `0 4px 12px ${c.shadow}` : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {name}
                </button>
              );
            })}
            <button
              onClick={() => setShowAddStore(true)}
              style={{
                padding: '8px 15px',
                borderRadius: 22,
                cursor: 'pointer',
                border: '1.5px dashed #e8e3dd',
                background: 'transparent',
                color: '#b5ada6',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              + New Store
            </button>
          </div>

          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#b5ada6',
              textTransform: 'uppercase' as const,
              letterSpacing: 1.2,
              marginBottom: 10,
            }}
          >
            Category
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap' as const,
              gap: 8,
              marginBottom: 28,
            }}
          >
            {CATEGORIES.map((cat) => {
              const active = isEdit
                ? editItem!.category === cat
                : newCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() =>
                    isEdit
                      ? setEditItem({ ...editItem!, category: cat })
                      : setNewCategory(cat)
                  }
                  style={{
                    padding: '8px 15px',
                    borderRadius: 22,
                    cursor: 'pointer',
                    border: 'none',
                    background: active
                      ? 'linear-gradient(135deg, #f97316, #14b8a6)'
                      : '#f5f3f0',
                    color: active ? '#fff' : '#78716c',
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    boxShadow: active
                      ? '0 4px 12px rgba(249,115,22,0.3)'
                      : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {CATEGORY_EMOJI[cat]} {cat}
                </button>
              );
            })}
          </div>

          <button
            onClick={isEdit ? saveEdit : addItem}
            style={{
              width: '100%',
              padding: '17px',
              borderRadius: 18,
              border: 'none',
              background: 'linear-gradient(135deg, #f97316 0%, #14b8a6 100%)',
              color: 'white',
              fontSize: 17,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(249,115,22,0.35)',
            }}
          >
            {isEdit ? 'Save Changes' : 'Add to List'}
          </button>
        </div>
      </div>
    );
  };

  const addStoreDialog = showAddStore && (
    <div
      style={{
        position: 'fixed' as const,
        inset: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(6px)',
        padding: '0 24px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowAddStore(false);
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 380,
          background: '#fff',
          borderRadius: 24,
          padding: '28px 24px',
        }}
      >
        <p
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: '#1c1917',
            marginBottom: 16,
            letterSpacing: -0.5,
          }}
        >
          Add a store
        </p>
        <input
          value={newStoreName}
          onChange={(e) => setNewStoreName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustomStore()}
          placeholder="Store name"
          autoFocus
          style={{
            width: '100%',
            padding: '13px 16px',
            borderRadius: 14,
            border: '1.5px solid #e8e3dd',
            background: '#faf9f7',
            color: '#1c1917',
            fontSize: 16,
            outline: 'none',
            marginBottom: 16,
            boxSizing: 'border-box' as const,
          }}
        />
        <p style={{ fontSize: 12, color: '#b5ada6', marginBottom: 20 }}>
          Note: custom stores won't have geo-triggering unless you add
          coordinates in Supabase manually.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowAddStore(false)}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: 14,
              border: 'none',
              background: '#f5f3f0',
              color: '#78716c',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={addCustomStore}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: 14,
              border: 'none',
              background: 'linear-gradient(135deg, #f97316, #14b8a6)',
              color: 'white',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Add Store
          </button>
        </div>
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <div
        style={{
          ...page,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        {bgBlobs}
        <div
          style={{
            position: 'relative' as const,
            zIndex: 1,
            textAlign: 'center' as const,
            padding: '0 32px',
          }}
        >
          <h1
            style={{
              margin: '0 0 8px',
              fontSize: 42,
              fontWeight: 800,
              letterSpacing: -1,
            }}
          >
            <span style={{ color: '#fff' }}>What</span>
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>Again</span>
          </h1>
          <p
            style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: 16,
              marginBottom: 48,
              fontWeight: 500,
            }}
          >
            Who's shopping?
          </p>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column' as const,
              gap: 14,
            }}
          >
            {['Cody', 'Kaylyn'].map((name) => (
              <button
                key={name}
                onClick={() => selectUser(name)}
                style={{
                  padding: '18px 48px',
                  borderRadius: 20,
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  fontSize: 20,
                  fontWeight: 800,
                  cursor: 'pointer',
                  letterSpacing: -0.5,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <p
            style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: 12,
              marginTop: 32,
            }}
          >
            Tap the 👤 icon anytime to switch
          </p>
        </div>
      </div>
    );
  }

  if (activeStore) {
    const c = cfg(activeStore);
    const listUnchecked = storeUnchecked(activeStore);
    const listChecked = storeChecked(activeStore);
    const grouped = CATEGORIES.reduce((acc, cat) => {
      const catItems = listUnchecked.filter((i) => i.category === cat);
      if (catItems.length > 0) acc[cat] = catItems;
      return acc;
    }, {} as Record<string, Item[]>);

    return (
      <div style={page}>
        {bgBlobs}
        {showAdd && itemSheet('add')}
        {editItem && itemSheet('edit')}
        {addStoreDialog}

        <div
          style={{
            padding: '24px 20px 20px',
            position: 'relative' as const,
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <button
                onClick={() => setActiveStore(null)}
                style={{
                  background: 'rgba(255,255,255,0.25)',
                  border: 'none',
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  fontSize: 18,
                  cursor: 'pointer',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ←
              </button>
              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 22,
                    fontWeight: 900,
                    color: '#fff',
                    letterSpacing: -0.5,
                    textShadow: '0 1px 4px rgba(0,0,0,0.2)',
                  }}
                >
                  {activeStore}
                </p>
                <p
                  style={{
                    margin: '2px 0 0',
                    fontSize: 13,
                    color: 'rgba(255,255,255,0.8)',
                    fontWeight: 500,
                  }}
                >
                  {listUnchecked.length === 0
                    ? quip
                    : `${listUnchecked.length} item${
                        listUnchecked.length !== 1 ? 's' : ''
                      } to grab`}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setNewStore(activeStore);
                setShowAdd(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 12,
                border: 'none',
                background: 'rgba(255,255,255,0.25)',
                color: 'white',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: 18 }}>+</span> Add Item
            </button>
          </div>
        </div>

        {nearbyStore && nearbyStore.name === activeStore && (
          <div
            style={{
              margin: '0 16px 12px',
              background: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 18,
              padding: '14px 18px',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              position: 'relative' as const,
              zIndex: 1,
            }}
          >
            <span style={{ fontSize: 22 }}>📍</span>
            <div>
              <p
                style={{
                  margin: 0,
                  fontWeight: 700,
                  fontSize: 14,
                  color: '#fff',
                }}
              >
                You're near {activeStore}!
              </p>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.8)',
                }}
              >
                {listUnchecked.length} item
                {listUnchecked.length !== 1 ? 's' : ''} to grab
              </p>
            </div>
          </div>
        )}

        <div
          style={{
            background: 'rgba(255,255,255,0.12)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px 24px 0 0',
            margin: '8px 0 0',
            padding: '16px 16px 120px',
            minHeight: 'calc(100vh - 120px)',
            position: 'relative' as const,
            zIndex: 1,
          }}
        >
          {loading && (
            <p
              style={{
                color: 'rgba(255,255,255,0.7)',
                textAlign: 'center' as const,
                marginTop: 40,
              }}
            >
              Loading...
            </p>
          )}

          {!loading &&
            listUnchecked.length === 0 &&
            listChecked.length === 0 && (
              <div style={{ textAlign: 'center' as const, marginTop: 60 }}>
                <p style={{ fontSize: 48, marginBottom: 12 }}>🛒</p>
                <p
                  style={{
                    color: 'rgba(255,255,255,0.8)',
                    fontSize: 16,
                    fontWeight: 600,
                  }}
                >
                  {quip}
                </p>
                <button
                  onClick={() => {
                    setNewStore(activeStore);
                    setShowAdd(true);
                  }}
                  style={{
                    marginTop: 20,
                    padding: '13px 28px',
                    borderRadius: 16,
                    border: 'none',
                    background: 'rgba(255,255,255,0.25)',
                    color: 'white',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Add an item
                </button>
              </div>
            )}

          {Object.entries(grouped).map(([cat, catItems]) => (
            <div key={cat} style={{ marginTop: 20 }}>
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase' as const,
                  color: 'rgba(255,255,255,0.7)',
                  letterSpacing: 1.2,
                  margin: '0 0 10px',
                }}
              >
                {CATEGORY_EMOJI[cat]} {cat}
              </p>
              {catItems.map((item) => (
                <SwipeableItem
                  key={item.id}
                  item={item}
                  onGrab={() => grabItem(item)}
                  onDelete={() => deleteItem(item.id)}
                  onEdit={() => setEditItem(item)}
                  gradient={c.gradient}
                  shadow={c.shadow}
                  currentUser={currentUser}
                />
              ))}
            </div>
          ))}

          {listChecked.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <p
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase' as const,
                    color: 'rgba(255,255,255,0.7)',
                    letterSpacing: 1.2,
                    margin: 0,
                  }}
                >
                  🛒 Got It ({listChecked.length})
                </p>
                <button
                  onClick={clearGotIt}
                  style={{
                    fontSize: 13,
                    color: '#fca5a5',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 700,
                  }}
                >
                  Clear All
                </button>
              </div>
              {listChecked.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '15px 18px',
                    background: 'rgba(255,255,255,0.15)',
                    borderRadius: 16,
                    marginBottom: 8,
                    opacity: 0.7,
                  }}
                >
                  <div
                    onClick={() => ungrabItem(item)}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 9,
                      background: '#22c55e',
                      cursor: 'pointer',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    ✓
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 16,
                        textDecoration: 'line-through',
                        color: 'rgba(255,255,255,0.7)',
                      }}
                    >
                      {item.quantity > 1 && (
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            marginRight: 6,
                          }}
                        >
                          ×{item.quantity}
                        </span>
                      )}
                      {item.name}
                    </p>
                    <p
                      style={{
                        margin: '2px 0 0',
                        fontSize: 11,
                        color: 'rgba(255,255,255,0.5)',
                      }}
                    >
                      Auto-removes in 24h · tap ✓ to undo
                    </p>
                  </div>
                  <button
                    onClick={() => deleteItem(item.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255,255,255,0.4)',
                      cursor: 'pointer',
                      fontSize: 22,
                      padding: 0,
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={page}>
      {bgBlobs}
      {showAdd && itemSheet('add')}
      {addStoreDialog}

      <div
        style={{
          padding: '24px 20px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative' as const,
          zIndex: 1,
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: -1,
            }}
          >
            <span
              style={{
                color: '#fff',
                textShadow: '0 1px 4px rgba(0,0,0,0.15)',
              }}
            >
              What
            </span>
            <span style={{ color: 'rgba(255,255,255,0.75)' }}>Again</span>
          </h1>
          <p
            style={{
              margin: '3px 0 0',
              fontSize: 13,
              color: 'rgba(255,255,255,0.75)',
              fontWeight: 500,
            }}
          >
            Hey {currentUser} ·{' '}
            {unchecked.length === 0
              ? quip
              : `${unchecked.length} item${
                  unchecked.length !== 1 ? 's' : ''
                } on your list`}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => {
              localStorage.removeItem('whatagain_user');
              setCurrentUser(null);
            }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: 'none',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontSize: 16,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Switch user"
          >
            👤
          </button>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              borderRadius: 14,
              border: 'none',
              background: 'rgba(255,255,255,0.25)',
              backdropFilter: 'blur(10px)',
              color: 'white',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
            }}
          >
            <span style={{ fontSize: 20, lineHeight: 1 }}>+</span> Add Item
          </button>
        </div>
      </div>

      {nearbyStore && (
        <div
          onClick={() => setActiveStore(nearbyStore.name)}
          style={{
            margin: '0 16px 14px',
            background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: 18,
            padding: '14px 18px',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            cursor: 'pointer',
            position: 'relative' as const,
            zIndex: 1,
          }}
        >
          <span style={{ fontSize: 22 }}>📍</span>
          <div>
            <p
              style={{
                margin: 0,
                fontWeight: 700,
                fontSize: 14,
                color: '#fff',
              }}
            >
              You're near {nearbyStore.name}!
            </p>
            <p
              style={{
                margin: '2px 0 0',
                fontSize: 13,
                color: 'rgba(255,255,255,0.8)',
              }}
            >
              Tap to see your list
            </p>
          </div>
        </div>
      )}

      <div
        style={{
          padding: '0 16px 32px',
          position: 'relative' as const,
          zIndex: 1,
        }}
      >
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}
        >
          {allStoreNames.map((name, idx) => {
            const c = cfg(name);
            const count = storeCount(name);
            const bubbles = BUBBLE_LAYOUTS[idx % BUBBLE_LAYOUTS.length];
            return (
              <div
                key={name}
                onClick={() => setActiveStore(name)}
                style={{
                  background: c.gradient,
                  borderRadius: 22,
                  boxShadow: `0 8px 24px ${c.shadow}`,
                  cursor: 'pointer',
                  position: 'relative' as const,
                  minHeight: 130,
                  overflow: 'hidden' as const,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {bubbles.map((b, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute' as const,
                      top: b.top,
                      bottom: b.bottom,
                      left: b.left,
                      right: b.right,
                      width: b.size,
                      height: b.size,
                      borderRadius: '50%',
                      background: `rgba(255,255,255,${b.opacity})`,
                    }}
                  />
                ))}
                {count > 0 && (
                  <div
                    style={{
                      position: 'absolute' as const,
                      top: 12,
                      right: 12,
                      minWidth: 26,
                      height: 26,
                      borderRadius: 13,
                      padding: '0 7px',
                      background: 'rgba(255,255,255,0.3)',
                      color: 'white',
                      fontSize: 12,
                      fontWeight: 800,
                      zIndex: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {count}
                  </div>
                )}
                <div
                  style={{
                    position: 'relative' as const,
                    zIndex: 1,
                    textAlign: 'center' as const,
                    padding: '20px 16px',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: name.length > 8 ? 18 : 22,
                      fontWeight: 900,
                      color: '#fff',
                      letterSpacing: -0.5,
                      textShadow: '0 1px 6px rgba(0,0,0,0.2)',
                      lineHeight: 1.2,
                    }}
                  >
                    {name}
                  </p>
                  <p
                    style={{
                      margin: '8px 0 0',
                      fontSize: 12,
                      fontWeight: 600,
                      color:
                        count > 0
                          ? 'rgba(255,255,255,0.95)'
                          : 'rgba(255,255,255,0.5)',
                    }}
                  >
                    {count > 0
                      ? `${count} item${count !== 1 ? 's' : ''} needed`
                      : 'Nothing needed'}
                  </p>
                </div>
              </div>
            );
          })}

          <div
            onClick={() => setShowAddStore(true)}
            style={{
              borderRadius: 22,
              border: '2px dashed rgba(255,255,255,0.3)',
              cursor: 'pointer',
              minHeight: 130,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column' as const,
              gap: 8,
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <span style={{ fontSize: 28, color: 'rgba(255,255,255,0.6)' }}>
              +
            </span>
            <p
              style={{
                margin: 0,
                fontSize: 13,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.6)',
              }}
            >
              Add Store
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
