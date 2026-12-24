import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { productDrafts } from "@/server/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return new Response("Unauthorized", {
      status: 401,
    });
  }

  const draft = await db.query.productDrafts.findFirst({
    where: eq(productDrafts.userId, session.user.id),
  });

  if (!draft) {
    return Response.json(null);
  }

  return Response.json({
    id: draft.id,
    data: JSON.parse(draft.data),
    updatedAt: draft.updatedAt,
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user.id) {
    return new Response('Unauthorized', {
      status: 401,
    });
  }

  const body = await request.json();

  const existingDraft = await db.query.productDrafts.findFirst({
    where: eq(productDrafts.userId, session.user.id),
  });

  if (existingDraft) {
    await db
      .update(productDrafts)
      .set({
        data: JSON.stringify(body.data),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(productDrafts.id, existingDraft.id),
          eq(productDrafts.userId, session.user.id),
        ),
      );

    return Response.json({
      id: existingDraft.id,
    });

  }

  const [draft] = await db
    .insert(productDrafts)
    .values({
      userId: session?.user.id,
      data: JSON.stringify(body.data),
    })
    .returning();

  return Response.json({
    id: draft?.id,
  });
}