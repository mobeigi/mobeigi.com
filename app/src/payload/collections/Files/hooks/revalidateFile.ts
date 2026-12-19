import { and, eq, getTableColumns, sql } from '@payloadcms/db-postgres/drizzle';
import type { PgTable } from '@payloadcms/db-postgres/drizzle/pg-core';
import type { CollectionAfterChangeHook, PayloadRequest } from 'payload';
import type { File } from '@/payload-types';
import { revalidatePostPage } from '../../Posts/hooks/revalidatePost';

const findPostsReferencingFile = async (req: PayloadRequest, fileId: File['id']) => {
  const { drizzle, tables } = req.payload.db;
  const posts = tables.posts as PgTable;
  const { id, _status, content } = getTableColumns(posts);

  // File blocks store their upload references inside the Lexical content tree.
  const rows = await drizzle
    .select({ id: sql<number>`${id}` })
    .from(posts)
    .where(
      and(
        eq(_status, 'published'),
        sql`jsonb_path_exists(
          ${content},
          '$.root.** ? ((@.type == "block" || @.type == "inlineBlock") && @.fields.blockType == "file" &&
            (@.fields.file == $id || @.fields.file.id == $id))',
          jsonb_build_object('id', ${fileId}::integer)
        )`,
      ),
    );
  if (!rows.length) return [];

  const { docs } = await req.payload.find({
    collection: 'posts',
    where: { id: { in: rows.map(({ id }) => id) }, _status: { equals: 'published' } },
    depth: 1,
    pagination: false,
    limit: 0,
    req,
  });

  return docs;
};

export const revalidateFile = async (req: PayloadRequest, doc: File) => {
  req.payload.logger.info(`Revalidating posts that reference file with id: ${doc.id}`);
  const posts = await findPostsReferencingFile(req, doc.id);
  await Promise.all(posts.map((post) => revalidatePostPage(req, post)));
};

export const revalidateFileAfterChange: CollectionAfterChangeHook<File> = async ({ doc, operation, req }) => {
  if (operation !== 'update') return doc;

  await revalidateFile(req, doc);
  return doc;
};
