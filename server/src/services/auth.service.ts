import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { ApiError } from "../utils/ApiError.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

const BCRYPT_ROUNDS = 12;

/** Fields that are safe to send to the browser. Never includes passwordHash or googleId. */
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  avatar: true,
  phone: true,
  role: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

// Compared against when the email doesn't exist, so a wrong email and a wrong
// password take the same time (no account-existence timing leak).
const DUMMY_HASH = bcrypt.hashSync("dawa-timing-equaliser", BCRYPT_ROUNDS);

export async function registerWithEmail(input: RegisterInput): Promise<PublicUser> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, passwordHash: true },
  });

  if (existing?.passwordHash) {
    throw ApiError.conflict("An account with this email already exists. Log in instead.");
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  if (existing) {
    // The email was first used with Google; let the person add a password to the same account.
    return prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash },
      select: publicUserSelect,
    });
  }

  return prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash },
    select: publicUserSelect,
  });
}

export async function loginWithEmail(input: LoginInput): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { ...publicUserSelect, passwordHash: true, googleId: true },
  });

  if (user && !user.passwordHash && user.googleId) {
    throw ApiError.badRequest("This account uses Google sign-in. Choose Continue with Google.");
  }

  const ok = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    throw new ApiError(401, "Email or password is incorrect");
  }

  const { passwordHash: _hash, googleId: _googleId, ...publicUser } = user;
  return publicUser;
}

export interface GoogleProfileInput {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
  avatar: string | null;
}

/** Finds the user by Google ID, links Google to an existing email account, or creates a new user. */
export async function upsertGoogleUser(profile: GoogleProfileInput): Promise<PublicUser> {
  const byGoogleId = await prisma.user.findUnique({
    where: { googleId: profile.googleId },
    select: publicUserSelect,
  });
  if (byGoogleId) return byGoogleId;

  const byEmail = await prisma.user.findUnique({
    where: { email: profile.email },
    select: { id: true, avatar: true },
  });

  if (byEmail) {
    // Only link to an existing account when Google has verified the email address.
    if (!profile.emailVerified) {
      throw ApiError.forbidden("Verify your Google email address, or log in with your password.");
    }
    return prisma.user.update({
      where: { id: byEmail.id },
      data: { googleId: profile.googleId, avatar: byEmail.avatar ?? profile.avatar },
      select: publicUserSelect,
    });
  }

  return prisma.user.create({
    data: {
      googleId: profile.googleId,
      email: profile.email,
      name: profile.name,
      avatar: profile.avatar,
    },
    select: publicUserSelect,
  });
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
}
