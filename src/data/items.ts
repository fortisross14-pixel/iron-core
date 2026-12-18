export type ItemId = 'repair_kit' | 'big_repair' | 'battery' | 'bind_core' | 'overclock_core' | 'revive_spark' | 'flow_disk' | 'surge_disk';

export interface Item {
  id: ItemId;
  name: string;
  price: number;
  desc: string;
  /** what it does */
  heal?: number;        // HP
  fullHeal?: boolean;
  energy?: number;
  revive?: boolean;
  capture?: number;     // capture multiplier
  regen?: number;       // disk: extra energy per turn while fitted to a mecha
  icon: string;         // glyph used until icon art exists
  color: string;
}

export const ITEMS: Record<ItemId, Item> = {
  repair_kit:     { id: 'repair_kit', name: 'Repair Kit', price: 60, desc: '+50 HP', heal: 50, icon: '✚', color: '#7fd04b' },
  big_repair:     { id: 'big_repair', name: 'Heavy Repair', price: 220, desc: 'Full HP', fullHeal: true, icon: '✚', color: '#ffd24a' },
  battery:        { id: 'battery', name: 'Battery Cell', price: 50, desc: '+60 energy', energy: 60, icon: 'ϟ', color: '#7fd6ff' },
  revive_spark:   { id: 'revive_spark', name: 'Revive Spark', price: 300, desc: 'Revive at half HP', revive: true, icon: '✦', color: '#ff9bd2' },
  bind_core:      { id: 'bind_core', name: 'Bind Core', price: 100, desc: 'Capture a wild mecha', capture: 1, icon: '◉', color: '#ffb000' },
  flow_disk:      { id: 'flow_disk', name: 'Flow Disk', price: 240, desc: 'Fit to a mecha: +4 energy/turn', regen: 4, icon: '◈', color: '#5fe0c8' },
  surge_disk:     { id: 'surge_disk', name: 'Surge Disk', price: 600, desc: 'Fit to a mecha: +8 energy/turn', regen: 8, icon: '◈', color: '#c07bff' },
  overclock_core: { id: 'overclock_core', name: 'Overclock Core', price: 350, desc: 'Capture, 2× chance', capture: 2, icon: '◎', color: '#ff5fee' },
};

export const ITEM_LIST = Object.values(ITEMS);
