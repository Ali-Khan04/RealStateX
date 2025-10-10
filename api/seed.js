import mongoose from "mongoose";
import dotenv from "dotenv";
import { faker } from "@faker-js/faker";
import Listing from "./models/listingSchema.js";

dotenv.config();

// --- Connect to MongoDB ---
mongoose
  .connect(process.env.MONGODB)
  .then(() => console.log("✅ MongoDB connected for seeding"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

// --- Pre-uploaded Cloudinary sample images ---
// (You can upload a few manually via Cloudinary UI, copy URLs here)
const imageSamples = [
  "https://res.cloudinary.com/ditn46rcb/image/upload/v1720000000/sample1.jpg",
  "https://res.cloudinary.com/ditn46rcb/image/upload/v1720000001/sample2.jpg",
  "https://res.cloudinary.com/ditn46rcb/image/upload/v1720000002/sample3.jpg",
  "https://res.cloudinary.com/ditn46rcb/image/upload/v1720000003/sample4.jpg",
  "https://res.cloudinary.com/ditn46rcb/image/upload/v1720000004/sample5.jpg",
];

// --- Generate fake listings ---
const createFakeListings = (count = 150) => {
  const listings = [];

  for (let i = 0; i < count; i++) {
    listings.push({
      title: faker.location.city() + " " + faker.word.noun() + " Apartment",
      description: faker.lorem.paragraph(),
      price: faker.number.int({ min: 100000, max: 2000000 }),
      address: faker.location.streetAddress(),
      bedrooms: faker.number.int({ min: 1, max: 5 }),
      bathrooms: faker.number.int({ min: 1, max: 3 }),
      area: faker.number.int({ min: 600, max: 4000 }),
      images: faker.helpers.arrayElements(imageSamples, 3),
    });
  }

  return listings;
};

// --- Seed function ---
const seedDatabase = async () => {
  try {
    await Listing.deleteMany({});
    const fakeListings = createFakeListings(150);
    await Listing.insertMany(fakeListings);
    console.log(`✅ Seeded ${fakeListings.length} listings successfully!`);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    mongoose.connection.close();
  }
};

seedDatabase();
