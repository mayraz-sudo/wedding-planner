/*
 * SupabaseAdapter — swapped in for LocalStorageAdapter once a couple logs in
 * (see auth.js). Implements the exact same contract (has/getAll/saveAll/
 * getSetting/setSetting), so Repository and every feature module work
 * completely unchanged regardless of which adapter is active.
 *
 * Every row lives in one generic `app_data` table (collection + jsonb data),
 * scoped to the signed-in user by Postgres Row Level Security — see
 * supabase/schema.sql. This adapter never filters by user_id itself; RLS
 * already guarantees each couple only ever sees their own rows.
 */
class SupabaseAdapter{
  constructor(client){
    this.client = client;
  }

  async _userId(){
    const { data } = await this.client.auth.getUser();
    return data && data.user ? data.user.id : null;
  }

  async has(collection){
    const { count, error } = await this.client
      .from('app_data')
      .select('id', { count: 'exact', head: true })
      .eq('collection', collection);
    if(error){ console.error('supabase has() failed', collection, error); return false; }
    return (count || 0) > 0;
  }

  async getAll(collection){
    const { data, error } = await this.client
      .from('app_data')
      .select('id, data, created_at, updated_at')
      .eq('collection', collection)
      .order('created_at', { ascending: true });
    if(error){ console.error('supabase getAll() failed', collection, error); return []; }
    return (data || []).map(row => ({
      ...row.data,
      id: row.id,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  async saveAll(collection, records){
    const userId = await this._userId();
    if(!userId) return;

    const { data: existingRows, error: listErr } = await this.client
      .from('app_data')
      .select('id')
      .eq('collection', collection);
    if(listErr){ console.error('supabase saveAll() list failed', collection, listErr); return; }

    const existingIds = new Set((existingRows || []).map(r => r.id));
    const newIds = new Set(records.map(r => r.id));
    const toDelete = [...existingIds].filter(id => !newIds.has(id));

    if(toDelete.length){
      const { error } = await this.client.from('app_data').delete().eq('collection', collection).in('id', toDelete);
      if(error) console.error('supabase saveAll() delete failed', collection, error);
    }

    if(records.length){
      const rows = records.map(r => {
        const { id, createdAt, updatedAt, ...rest } = r;
        return {
          id,
          user_id: userId,
          collection,
          data: rest,
          created_at: createdAt || new Date().toISOString(),
          updated_at: updatedAt || new Date().toISOString()
        };
      });
      const { error } = await this.client.from('app_data').upsert(rows, { onConflict: 'id' });
      if(error) console.error('supabase saveAll() upsert failed', collection, error);
    }
  }

  async getSetting(key, fallback){
    const { data, error } = await this.client
      .from('app_settings')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    if(error || !data) return fallback;
    return data.value;
  }

  async setSetting(key, value){
    const userId = await this._userId();
    if(!userId) return;
    const { error } = await this.client
      .from('app_settings')
      .upsert({ user_id: userId, key, value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,key' });
    if(error) console.error('supabase setSetting() failed', key, error);
  }
}
