/*
 * Repository — the only persistence API feature modules call.
 * Wraps a storage adapter with per-entity CRUD, UUID ids, and
 * createdAt/updatedAt timestamps (useful for future sync/conflict
 * resolution once this moves to a real backend).
 *
 * The active adapter can be swapped at runtime via setActiveAdapter() —
 * auth.js does this on login/logout to move between LocalStorageAdapter
 * and SupabaseAdapter. No feature module (guests.js, budget.js, etc.)
 * needs to know or care which one is active.
 */
let currentAdapter = new LocalStorageAdapter('wedding-mairaz');

function setActiveAdapter(adapter){
  currentAdapter = adapter;
}

function createEntityRepository(collection){
  return {
    async list(){
      return currentAdapter.getAll(collection);
    },
    async add(data){
      const records = await currentAdapter.getAll(collection);
      const record = { id: uid(), createdAt: nowIso(), updatedAt: nowIso(), ...data };
      records.push(record);
      await currentAdapter.saveAll(collection, records);
      return record;
    },
    async update(id, patch){
      const records = await currentAdapter.getAll(collection);
      const idx = records.findIndex(r => r.id === id);
      if(idx === -1) return null;
      records[idx] = { ...records[idx], ...patch, updatedAt: nowIso() };
      await currentAdapter.saveAll(collection, records);
      return records[idx];
    },
    async remove(id){
      const records = await currentAdapter.getAll(collection);
      await currentAdapter.saveAll(collection, records.filter(r => r.id !== id));
    },
    async replaceAll(records){
      await currentAdapter.saveAll(collection, records);
    }
  };
}

const Repository = {
  guests: createEntityRepository('guests'),
  vendors: createEntityRepository('vendors'),
  tasks: createEntityRepository('tasks'),
  attractions: createEntityRepository('attractions'),
  gettingReady: createEntityRepository('gettingReady')
};

// Used directly by main.js/budget.js for scalar app-level settings
// (budgetTarget, venueCommitment) and the "were tasks ever seeded" check.
// Proxies to whichever adapter is currently active.
const storageAdapter = {
  has: (...args) => currentAdapter.has(...args),
  getSetting: (...args) => currentAdapter.getSetting(...args),
  setSetting: (...args) => currentAdapter.setSetting(...args)
};
