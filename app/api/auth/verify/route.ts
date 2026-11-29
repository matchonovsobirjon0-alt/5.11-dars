import { tokenGenerator } from "@/lib/auth";
import { UserSchema } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { email, otp } = await req.json();

  if (!email || !otp) {
    return NextResponse.json({ message: "Email va otp bo'lishi shart" });
  }

  const foundedUser = await UserSchema.findOne({ email });

  if (!foundedUser) {
    return NextResponse.json({ message: "Foydalanuvchi topilmadi" });
  }

  if (
    foundedUser.otpTime &&
    Date.now() >= new Date(foundedUser.otpTime).getTime()
  ) {
    return NextResponse.json({ message: "Kodning vaqti tugagan" });
  }

  if (foundedUser.otp && foundedUser.otp !== otp) {
    return NextResponse.json({ message: "Tasdiqlash kodi xato" });
  }

  foundedUser.isVerified = true;
  foundedUser.otp = "";
  foundedUser.otpTime = new Date(0);

  await foundedUser.save();

  const token = await tokenGenerator({
    email: foundedUser.email,
    username: foundedUser.username,
  });
  return NextResponse.json({ message: "Muvaffaqiyatli", token });
}
