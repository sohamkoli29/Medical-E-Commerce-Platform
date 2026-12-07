import passport from "passport";
import { Strategy as GoogleStrategy, type Profile } from "passport-google-oauth20";
import { upsertGoogleUser } from "../services/auth.service.js";
import { env, isGoogleAuthEnabled } from "./env.js";

/**
 * Google OAuth 2.0 via Passport, without sessions: on success we issue our own JWT cookie.
 * The callback URL goes through the Next.js rewrite so the cookie is set on the app's origin.
 */
export function configurePassport() {
  if (!isGoogleAuthEnabled) {
    console.warn("Google sign-in is off: set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it.");
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${env.API_PUBLIC_URL}/api/auth/google/callback`,
        scope: ["profile", "email"],
      },
      (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) {
          done(null, false, { message: "Google didn't share an email address" });
          return;
        }
        upsertGoogleUser({
          googleId: profile.id,
          email,
          emailVerified: profile._json.email_verified === true,
          name: profile.displayName || email.split("@")[0] || "Dawa user",
          avatar: profile.photos?.[0]?.value ?? null,
        })
          .then((user) => done(null, { id: user.id, role: user.role }))
          .catch((err: unknown) => done(err as Error));
      },
    ),
  );
}

export { passport };
