import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { NoteModel } from "@/models/Note";

function getToken(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.replace("Bearer ", "");
}

function mapNote(note: any) {
  return {
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    sketch: note.sketch || "",
    tags: note.tags,
    notebook: note.notebook,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
    userId: note.userId.toString(),
  };
}

export async function GET(request: Request) {
  const token = getToken(request);
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    return NextResponse.json({ error: "Invalid token." }, { status: 401 });
  }

  await connectToDatabase();
  const notes = await NoteModel.find({ userId: payload.userId }).sort({ updatedAt: -1 });

  return NextResponse.json(notes.map(mapNote));
}

export async function POST(request: Request) {
  const token = getToken(request);
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    return NextResponse.json({ error: "Invalid token." }, { status: 401 });
  }

  const body = await request.json();
  await connectToDatabase();

  const note = await NoteModel.create({
    title: body.title || "Untitled note",
    content: body.content || "",
    sketch: body.sketch || "",
    tags: body.tags || [],
    notebook: body.notebook || "Personal",
    userId: payload.userId,
  });

  return NextResponse.json(mapNote(note), { status: 201 });
}

export async function PUT(request: Request) {
  const token = getToken(request);
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    return NextResponse.json({ error: "Invalid token." }, { status: 401 });
  }

  const body = await request.json();
  await connectToDatabase();

  const updated = await NoteModel.findOneAndUpdate(
    { _id: body.id, userId: payload.userId },
    {
      ...body,
      updatedAt: new Date(),
    },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  return NextResponse.json(mapNote(updated));
}

export async function DELETE(request: Request) {
  const token = getToken(request);
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    return NextResponse.json({ error: "Invalid token." }, { status: 401 });
  }

  const body = await request.json();
  await connectToDatabase();

  const deleted = await NoteModel.findOneAndDelete({
    _id: body.id,
    userId: payload.userId,
  });

  if (!deleted) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
