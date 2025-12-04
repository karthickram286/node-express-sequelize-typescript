import { Request, Response, NextFunction } from 'express';
import Profile from '../models/Profile';

export interface ProfileRequest extends Request {
  profile?: Profile;
}

export const getProfile = async (
  req: ProfileRequest,
  res: Response,
  next: NextFunction
) => {
  const profileIdHeader = req.get('profile_id');

  if (!profileIdHeader) {
    return res.status(401).json({ success: false, message: 'Missing profile_id header' });
  }

  const profileId = Number(profileIdHeader);
  if (Number.isNaN(profileId)) {
    return res.status(400).json({ success: false, message: 'Invalid profile_id header' });
  }

  const profile = await Profile.findByPk(profileId);
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  req.profile = profile;
  return next();
};
