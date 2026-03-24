import { supabaseDbClient } from '../config/supabase.js';

export const applicationModel = {
  async create({ jobId, applicantId, coverLetter }) {
    const { data, error } = await supabaseDbClient
      .from('applications')
      .insert({
        job_id: jobId,
        applicant_id: applicantId,
        cover_letter: coverLetter || null
      })
      .select('id, job_id, applicant_id, status, cover_letter, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async getByApplicantId(applicantId) {
    const { data, error } = await supabaseDbClient
      .from('applications')
      .select(
        'id, status, cover_letter, created_at, job:jobs(id, title, company, company_logo_url, location, employment_type, experience_level, work_mode, category, tags, salary_min, salary_max, is_featured, created_at)'
      )
      .eq('applicant_id', applicantId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  },

  async getByRecruiterId(recruiterId) {
    const { data, error } = await supabaseDbClient
      .from('applications')
      .select(
        'id, status, cover_letter, created_at, job:jobs!inner(id, title, company, location, recruiter_id), applicant:users!applications_applicant_id_fkey(id, full_name, email)'
      )
      .eq('jobs.recruiter_id', recruiterId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  }
};
