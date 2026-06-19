import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  const { email, password, name } = await request.json();

  if (!email || !password || !name) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 }
    );
  }

  await connectToDatabase();

  const existing = await UserModel.findOne({ email });
  if (existing) {
    return NextResponse.json(
      { error: "An account already exists for this email." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await UserModel.create({
    name,
    email,
    passwordHash,
  });

  const token = signToken({ userId: user._id.toString(), email: user.email });

  return NextResponse.json(
    {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    },
    { status: 201 }
  );
}
