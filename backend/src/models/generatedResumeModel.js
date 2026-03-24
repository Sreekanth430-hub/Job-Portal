import { supabaseDbClient } from '../config/supabase.js';

export const generatedResumeModel = {
  async create({ userId, resumeData, templateName, resumeUrl }) {
    const { data, error } = await supabaseDbClient
      .from('generated_resumes')
      .insert({
        user_id: userId,
        resume_data: resumeData,
        template_name: templateName || 'modern',
        resume_url: resumeUrl || null
      })
      .select('id, user_id, resume_data, template_name, resume_url, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async listByUserId(userId) {
    const { data, error } = await supabaseDbClient
      .from('generated_resumes')
      .select('id, user_id, resume_data, template_name, resume_url, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  }
};
