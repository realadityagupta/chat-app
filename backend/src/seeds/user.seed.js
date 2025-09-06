import { config } from "dotenv";
import { connectDB } from "../lib/db.js";
import User from "../models/user.model.js";

config();

const seedUsers = [
  // Female Users
  {
    email: "emma.thompson@example.com",
    fullName: "Mary Jane",
    password: "123456",
    profile: "https://i.pinimg.com/1200x/39/86/ee/3986eeac7ace78f7783eb378822c18ad.jpg",
  },
  {
    email: "olivia.miller@example.com",
    fullName: "Priya Malik",
    password: "123456",
    profile: "https://i.pinimg.com/736x/4e/ca/1b/4eca1bebb1b9a4ea3ceca142c91eae5c.jpg",
  },
  {
    email: "sophia.davis@example.com",
    fullName: "Vanshika Dubey",
    password: "123456",
    profile: "https://i.pinimg.com/1200x/9f/be/07/9fbe074a19dc5f635cb1a841326622b7.jpg",
  },
  {
    email: "ava.wilson@example.com",
    fullName: "Sakshi Kumari",
    password: "123456",
    profile: "https://i.pinimg.com/736x/f1/9c/15/f19c15d0f64d4ab247eab3eb506d6722.jpg",
  },
  {
    email: "isabella.brown@example.com",
    fullName: "Sabnam Khatun",
    password: "123456",
    profile: "https://i.pinimg.com/1200x/2d/e2/54/2de2545879263df2a5c54f2340350cb1.jpg",
  },
  {
    email: "mia.johnson@example.com",
    fullName: "Harini Shah",
    password: "123456",
    profile: "https://i.pinimg.com/736x/b2/ca/70/b2ca704d39e2ae06c18c5c0e8ddb236a.jpg",
  },
  {
    email: "charlotte.williams@example.com",
    fullName: "Ms Malini Chakraborty",
    password: "123456",
    profile: "https://i.pinimg.com/736x/7d/45/d5/7d45d52683db14579e6834306eae740a.jpg",
  },
  {
    email: "amelia.garcia@example.com",
    fullName: "Urvi Sharma",
    password: "123456",
    profile: "https://i.pinimg.com/1200x/a6/a6/76/a6a6769a020fda3ac78fff50a6dc1de2.jpg",
  },

  // Male Users
  {
    email: "james.anderson@example.com",
    fullName: "Jeffery Dickson",
    password: "123456",
    profile: "https://ih1.redbubble.net/image.1824814145.1484/st,small,507x507-pad,600x600,f8f8f8.jpg",
  },
  {
    email: "william.clark@example.com",
    fullName: "Adonis Jamiesser",
    password: "123456",
    profile: "https://i.pinimg.com/736x/ab/41/2e/ab412e263034f79a9c6ae07673e4e158.jpg",
  },
  {
    email: "benjamin.taylor@example.com",
    fullName: "Ismail Khan",
    password: "123456",
    profile: "https://i.pinimg.com/736x/cb/88/8f/cb888f673df3857078342900aa5b32bc.jpg",
  },
  {
    email: "lucas.moore@example.com",
    fullName: "Muthu Swami Iyyer",
    password: "123456",
    profile: "https://i.pinimg.com/736x/75/38/f9/7538f9d345a5d16bba66653753c71239.jpg",
  },
  {
    email: "henry.jackson@example.com",
    fullName: "Rahul Verma",
    password: "123456",
    profile: "https://i.pinimg.com/736x/55/67/79/5567796eaf48b472c62c453d2bd0dec7.jpg",
  },
  {
    email: "alexander.martin@example.com",
    fullName: "Harpreet Singh Brar",
    password: "123456",
    profile: "https://i.pinimg.com/1200x/e3/8f/e6/e38fe676265992411a5514a4ccb176e4.jpg",
  },
  {
    email: "daniel.rodriguez@example.com",
    fullName: "Aryan Kapoor",
    password: "123456",
    profile: "https://i.pinimg.com/736x/a6/6b/7a/a66b7a7a36406939c509f1a5ac65fd8f.jpg",
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    const keepEmails = [
      "one1@gmail.com",         // 👈 your email
      "two2@gmail.com"      // 👈 second user's email
    ];

    // 1. Delete all users except the two real ones
    await User.deleteMany({ email: { $nin: keepEmails } });

    // 2. Insert the seed users
    await User.insertMany(seedUsers);

    console.log("Database reseeded successfully ✅");
    process.exit();
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};
// Call the function
seedDatabase();