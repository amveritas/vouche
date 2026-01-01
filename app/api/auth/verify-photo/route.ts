import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../../server/storage';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    await storage.markPhotoVerified(userId);
    await storage.markUserVerified(userId);
    return NextResponse.json({ message: "Photos verified" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to verify photos" },
      { status: 500 }
    );
  }
}

