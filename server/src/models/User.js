import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const ROLES = ["admin", "member"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      minlength: 6,
      select: false,
      required: function () {
        return !this.googleId;
      },
    },
    avatar: { url: String, publicId: String },
    bio: { type: String, maxlength: 500 },
    role: { type: String, enum: ROLES, default: "member" },
    googleId: { type: String, sparse: true, unique: true },
    isEmailVerified: { type: Boolean, default: false },
    refreshTokens: [
      {
        tokenHash: String,
        expiresAt: Date,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    teams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    lastLoginAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (entered) {
  if (!this.password) return false;
  return bcrypt.compare(entered, this.password);
};

userSchema.methods.toPublicJSON = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    bio: this.bio,
    role: this.role,
    createdAt: this.createdAt,
  };
};

userSchema.statics.ROLES = ROLES;

const User = mongoose.model("User", userSchema);
export default User;
