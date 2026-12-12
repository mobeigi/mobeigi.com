import BlogPage from '@/containers/BlogPage';
import { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import { mapPostToPostMeta } from '@/utils/payload/server';
import { getViewCounts } from 'payload-view-counter';
import { BlogPostMeta, BlogPostRelatedMeta } from '@/types/blog';
import { sortBlogPostMetaByViews } from '@/utils/blog/post';
import Breadcrumbs from '@/components/Breadcrumbs';
import { generateBreadcrumbs } from './breadcrumbs';
import { cacheLife } from 'next/cache';

/**
 * Data fetching
 */

const getAllBlogPostMetas = async () => {
  'use cache';
  cacheLife('alwaysCheck15m');

  const payload = await getPayload({
    config,
  });

  const posts = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    depth: 1,
    limit: 0,
    pagination: false,
  });

  const viewCounts = await getViewCounts(payload, { collection: 'posts', ids: posts.docs.map(({ id }) => id) });
  return (
    await Promise.all(
      posts.docs.map(async (post) => {
        const postMeta = await mapPostToPostMeta(post, viewCounts.get(String(post.id)) ?? 0);
        if (!postMeta) {
          console.warn('postMeta should not be null.');
          return null;
        }
        const commentCount = await payload.count({
          collection: 'comments',
          where: { post: { equals: post.id } },
        });

        const relatedMeta: BlogPostRelatedMeta = {
          commentCount: commentCount.totalDocs,
        };

        const blogPostMeta: BlogPostMeta = {
          post: postMeta,
          related: relatedMeta,
        };

        return blogPostMeta;
      }),
    )
  )
    .filter((obj) => obj !== null)
    .sort(sortBlogPostMetaByViews);
};

/**
 * Metadata
 */
export const metadata: Metadata = {
  title: 'Blog',
  description: "Explore Mo's blog for insights on programming, technology, and other topics of interest.",
  alternates: {
    canonical: '/blog/',
  },
};

/**
 * Handler
 */
const BlogPageHandler = async () => {
  const blogPostMetas = await getAllBlogPostMetas();

  const breadcrumbs = generateBreadcrumbs();

  return (
    <div>
      {breadcrumbs && (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
          <Breadcrumbs breadcrumbList={breadcrumbs} />
        </>
      )}
      <BlogPage blogPostMetas={blogPostMetas} />
    </div>
  );
};

export default BlogPageHandler;
