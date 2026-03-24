import { supabaseDbClient } from '../config/supabase.js';

export const resumeModel = {
  async create({ userId, resumeUrl, extractedSkills, experienceYears }) {
    const { data, error } = await supabaseDbClient
      .from('resumes')
      .insert({
        user_id: userId,
        resume_url: resumeUrl,
        extracted_skills: extractedSkills || [],
        experience_years: typeof experienceYears === 'number' ? experienceYears : null
      })
      .select('id, user_id, resume_url, extracted_skills, experience_years, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async getLatestByUserId(userId) {
    const { data, error } = await supabaseDbClient
      .from('resumes')
      .select('id, user_id, resume_url, extracted_skills, experience_years, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async listByUserId(userId) {
    const { data, error } = await supabaseDbClient
      .from('resumes')
      .select('id, user_id, resume_url, extracted_skills, experience_years, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  }
};
