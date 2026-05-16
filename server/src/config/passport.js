import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import config from "./index.js";
import { findOrCreateGoogleUser } from "../services/authService.js";

export const initPassport = () => {
  if (!config.google.clientId || !config.google.clientSecret) {
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackUrl,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const tokens = await findOrCreateGoogleUser(profile);
          done(null, tokens);
        } catch (err) {
          done(err, null);
        }
      }
    )
  );

  return true;
};

export default passport;
