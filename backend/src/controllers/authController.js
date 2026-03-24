import { supabaseAuthClient } from '../config/supabase.js';
import { env } from '../config/env.js';
import { userModel } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { USER_ROLES } from '../utils/constants.js';

const formatUser = (profile) => ({
  id: profile.id,
  email: profile.email,
  fullName: profile.full_name,
  role: profile.role,
  createdAt: profile.created_at
});

export const register = asyncHandler(async (req, res) => {
  const { email, password, fullName, role } = req.body;

  const { data, error } = await supabaseAuthClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role
      }
    }
  });

  if (error || !data.user) {
    throw new ApiError(400, error?.message || 'Unable to register user', 'REGISTER_FAILED');
  }

  const profile = await userModel.upsertProfile({
    id: data.user.id,
    email,
    fullName,
    role
  });

  let token = data.session?.access_token || null;

  if (!token) {
    const loginAttempt = await supabaseAuthClient.auth.signInWithPassword({ email, password });
    token = loginAttempt.data.session?.access_token || null;
  }

  return res.status(201).json({
    token,
    user: formatUser(profile),
    message: token ? 'Account created successfully' : 'Account created. Check your email to verify login access.'
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabaseAuthClient.auth.signInWithPassword({
    email,
    password
  });

  if (error || !data.session || !data.user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  let profile = await userModel.getById(data.user.id);

  if (!profile) {
    profile = await userModel.upsertProfile({
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.user_metadata?.full_name || data.user.email,
      role: data.user.user_metadata?.role || USER_ROLES.JOB_SEEKER
    });
  }

  return res.json({
    token: data.session.access_token,
    user: formatUser(profile)
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const redirectBase = env.frontendUrl.endsWith('/') ? env.frontendUrl.slice(0, -1) : env.frontendUrl;

  const { error } = await supabaseAuthClient.auth.resetPasswordForEmail(email, {
    redirectTo: `${redirectBase}/reset-password`
  });

  if (error) {
    throw new ApiError(400, error.message || 'Unable to initiate password reset', 'FORGOT_PASSWORD_FAILED');
  }

  return res.json({
    message: 'If an account with that email exists, a reset link has been sent.'
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken, password } = req.body;

  const { error: sessionError } = await supabaseAuthClient.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken
  });

  if (sessionError) {
    throw new ApiError(400, 'The password reset link is invalid or has expired', 'INVALID_RESET_SESSION');
  }

  const { data, error: updateError } = await supabaseAuthClient.auth.updateUser({ password });

  if (updateError || !data.user) {
    throw new ApiError(400, updateError?.message || 'Unable to reset password', 'RESET_PASSWORD_FAILED');
  }

  await supabaseAuthClient.auth.signOut();

  return res.json({
    message: 'Password updated successfully. Please log in with your new password.'
  });
});
