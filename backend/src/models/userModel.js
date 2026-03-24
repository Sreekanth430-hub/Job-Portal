import { supabaseDbClient } from '../config/supabase.js';
import { USER_ROLES } from '../utils/constants.js';

export const userModel = {
  async upsertProfile({ id, email, fullName, role }) {
    const { data, error } = await supabaseDbClient
      .from('users')
      .upsert(
        {
          id,
          email,
          full_name: fullName,
          role
        },
        { onConflict: 'id' }
      )
      .select('id, email, full_name, role, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async getById(id) {
    const { data, error } = await supabaseDbClient
      .from('users')
      .select('id, email, full_name, role, created_at')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async getByIds(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      return [];
    }

    const { data, error } = await supabaseDbClient
      .from('users')
      .select('id, email, full_name, role, created_at')
      .in('id', ids);

    if (error) {
      throw error;
    }

    return data || [];
  },

  async searchJobSeekers({ query, excludeUserId, limit = 10 }) {
    let request = supabaseDbClient
      .from('users')
      .select('id, email, full_name, role, created_at')
      .eq('role', USER_ROLES.JOB_SEEKER)
      .neq('id', excludeUserId)
      .order('full_name', { ascending: true })
      .limit(limit);

    if (query) {
      const clean = query.replace(/[%]/g, '').trim();

      if (clean) {
        request = request.or(`full_name.ilike.%${clean}%,email.ilike.%${clean}%`);
      }
    }

    const { data, error } = await request;

    if (error) {
      throw error;
    }

    return data || [];
  }
};
