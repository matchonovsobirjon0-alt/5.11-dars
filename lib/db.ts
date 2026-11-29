import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI as string;

const globalsForMongoose = global as unknown as {
  mongooseConn?: typeof mongoose;
};

export const connectDB = async () => {
  if (!MONGO_URI) {
    throw new Error("Uri da xatolik");
  }

  if (!globalsForMongoose.mongooseConn) {
    globalsForMongoose.mongooseConn = await mongoose
      .connect(MONGO_URI)
      .catch((error) => {
        globalsForMongoose.mongooseConn = undefined;
        throw console.error();
      });
  }

  return globalsForMongoose.mongooseConn;
};
