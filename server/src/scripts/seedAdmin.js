// Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Run: npm run seed:admin
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../modules/users/users.model");
const { Session } = require("../modules/auth/auth.model");
const { hashPassword } = require("../modules/auth/auth.service");
const { register: adminSchema } = require("../modules/auth/auth.validation");

const seedAdmin = async () => {
  const result = adminSchema.safeParse({
    name: process.env.ADMIN_NAME || "Admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`Check ADMIN_EMAIL and ADMIN_PASSWORD in .env (${problems.join("; ")})`);
  }
  const { name, email, password } = result.data;

  await connectDB();
  const existing = await User.findOne({ email });
  if (existing?.role === "admin") {
    console.log("This admin already exists. Nothing changed.");
    return;
  }

  // If someone already registered with this email, replace their password and log
  // them out, so only the person who knows ADMIN_PASSWORD becomes admin.
  const user = existing || new User({ email });
  user.set({ name, password: await hashPassword(password), role: "admin", isEmailVerified: true });
  await user.save();
  await Session.deleteMany({ user: user._id });
  console.log(`Admin ready: ${email}`);
};

seedAdmin()
  .catch((error) => {
    console.error("Could not create admin:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
