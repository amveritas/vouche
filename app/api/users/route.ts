import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../server/storage';
import { insertUserSchema } from '../../../shared/schema';
import { fromZodError } from 'zod-validation-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = insertUserSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: fromZodError(validation.error).message },
        { status: 400 }
      );
    }
    
    const user = await storage.createUser(validation.data);
    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: "Failed to create user", details: error?.message },
      { status: 500 }
    );
  }
}

