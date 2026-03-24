import { supabaseAuthClient } from '../config/supabase.js';
import { userModel } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { USER_ROLES } from '../utils/constants.js';

export const authenticate = async (req, _res, next) => {
  try {
    const authorization = req.headers.authorization || '';

    if (!authorization.startsWith('Bearer ')) {
      throw new ApiError(401, 'Missing or invalid authorization header', 'UNAUTHORIZED');
    }

    const token = authorization.slice(7);
    // Validate Supabase-issued JWT and retrieve the auth user.
    const { data, error } = await supabaseAuthClient.auth.getUser(token);

    if (error || !data.user) {
      throw new ApiError(401, 'Invalid or expired token', 'UNAUTHORIZED');
    }

    let profile = await userModel.getById(data.user.id);

    if (!profile) {
      // Backfill the public profile if a legacy auth user has no row in public.users.
      profile = await userModel.upsertProfile({
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.user_metadata?.full_name || data.user.email,
        role: data.user.user_metadata?.role || USER_ROLES.JOB_SEEKER
      });
    }

    req.user = {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role,
      token
    };

    next();
  } catch (error) {
    next(error);
  }
};
