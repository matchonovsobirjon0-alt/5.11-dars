import { connectDB } from "@/lib/db";
import { UserSchema } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  const { username, email, password } = await request.json();

  if (!username || !email || !password) {
    return NextResponse.json({ massage: "Barcha maydonalarni to'ldiring" });
  }

  await connectDB();

  const foundUser = await UserSchema.findOne({ email });

  if (foundUser) {
    return NextResponse.json({
      massage: "Siz allaqachon ro'yxatdan o'tgansiz log in qilingiz mumkin",
    });
  }

  const randomCode = Array.from({ length: 6 }, () =>
    Math.floor(Math.random() * 9),
  ).join("");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "madaminjonromonov82@gmail.com",
      pass: process.env.PASS,
    },
  });

  await UserSchema.create({
    username,
    email,
    password: await bcrypt.hash(password, 12),
    otp: randomCode,
    otpTime: new Date(Date.now() + 120000),
  });

  await transporter.sendMail({
    subject: "Blog",
    from: "madaminjonromonov82@gmail.com",
    to: email,
    html: `
    <h1>Tasdiqlash kodi: <b>${randomCode}</b></h1>
    `,
  });

  return NextResponse.json({
    massage: "Tasdiqlash kodi emailmgizga jo'natildi.Email:" + email,
  });
}
