import { supabaseDbClient } from '../config/supabase.js';

export const savedJobModel = {
  async create({ jobId, userId }) {
    const { data, error } = await supabaseDbClient
      .from('saved_jobs')
      .insert({
        job_id: jobId,
        user_id: userId
      })
      .select('id, job_id, user_id, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async remove({ jobId, userId }) {
    const { error } = await supabaseDbClient
      .from('saved_jobs')
      .delete()
      .eq('job_id', jobId)
      .eq('user_id', userId);

    if (error) {
      throw error;
    }

    return { jobId, userId };
  },

  async getByUserId(userId) {
    const { data, error } = await supabaseDbClient
      .from('saved_jobs')
      .select(
        'id, created_at, job:jobs(id, title, company, company_logo_url, location, employment_type, experience_level, work_mode, category, tags, salary_min, salary_max, is_featured, created_at)'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  },

  async getSavedJobIds(userId) {
    const { data, error } = await supabaseDbClient.from('saved_jobs').select('job_id').eq('user_id', userId);

    if (error) {
      throw error;
    }

    return (data || []).map((item) => item.job_id);
  }
};
