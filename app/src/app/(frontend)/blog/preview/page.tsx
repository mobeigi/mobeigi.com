import { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import BlogPost, { BlogPostProps } from '@/containers/BlogPost';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { BlogPostContent, BlogPostMeta, BlogPostRelatedMeta, ExternalDiscussion } from '@/types/blog';
import { mapPostToPostMeta, mapComments } from '@/utils/payload/server';
import { getViewCount } from 'payload-view-counter';
import { countTotalComments } from '@/utils/blog/comments';
import Breadcrumbs from '@/components/Breadcrumbs';
import { generateBreadcrumbs } from '../[...slug]/breadcrumbs';
import { Post as PayloadPost } from '@/payload-types';
import { resolveCategoryUrl } from '@/payload/collections/Category/resolveUrl';

export const dynamic = 'force-dynamic';

type PreviewSearchParams = { postId?: string | string[] };

/**
 * Data fetching
 */
const getPayloadPostFromSearchParams = async ({
  searchParams,
}: {
  searchParams: PreviewSearchParams;
}): Promise<PayloadPost | null> => {
  const { postId } = searchParams;
  if (typeof postId !== 'string') {
    return null;
  }

  const id = Number(postId);
  if (!Number.isSafeInteger(id) || id < 1 || String(id) !== postId) {
    return null;
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (user?.collection !== 'users') {
    return null;
  }

  return payload.findByID({
    collection: 'posts',
    id,
    depth: 1,
    draft: true,
    user,
    overrideAccess: false,
    disableErrors: true,
  });
};

const getMissingPreviewFields = (post: PayloadPost): string[] => {
  const missingFields: string[] = [];

  if (!post.title?.trim()) missingFields.push('Title (title)');
  if (!post.content?.root?.children?.length) missingFields.push('Content (content)');
  if (!post.excerpt?.trim()) missingFields.push('Excerpt (excerpt)');
  if (!post.slug?.trim()) missingFields.push('Slug (slug)');
  if (!post.category || typeof post.category !== 'object' || !resolveCategoryUrl(post.category)) {
    missingFields.push('Category (category)');
  }
  if (!post.publishedAt || Number.isNaN(Date.parse(post.publishedAt))) {
    missingFields.push('Published At Date (publishedAt)');
  }

  return missingFields;
};

/**
 * Transforms a Post to a BlogPostProps object
 */
const transformPostToBlogPostProps = async (post: PayloadPost): Promise<BlogPostProps | null> => {
  const payload = await getPayload({ config });
  const views = await getViewCount(payload, { collection: 'posts', id: post.id });
  const postMeta = await mapPostToPostMeta(post, views);
  if (!postMeta) {
    return null;
  }

  const content: BlogPostContent = {
    body: post.content,
  };

  const externalDiscussions: ExternalDiscussion[] =
    post.externalDiscussions
      ?.filter((externalDiscussion) => externalDiscussion.url?.trim())
      .map((externalDiscussion) => ({
        title: externalDiscussion.title ?? undefined,
        url: externalDiscussion.url,
      })) ?? [];

  const comments = await payload.find({
    collection: 'comments',
    where: {
      post: { equals: post.id },
    },
    depth: 1,
    limit: 0,
    pagination: false,
  });

  const mappedComments = await mapComments(comments.docs);

  const relatedMeta: BlogPostRelatedMeta = {
    commentCount: countTotalComments(mappedComments),
  };

  const meta: BlogPostMeta = {
    post: { ...postMeta, url: `/blog/preview/?postId=${post.id}` },
    related: relatedMeta,
  };

  return { meta, content, externalDiscussions, comments: mappedComments };
};

/**
 * Metadata
 */
export const metadata: Metadata = {
  title: 'Draft preview',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/**
 * Handler
 */
const BlogPostPreviewHandler = async ({
  searchParams: searchParamsPromise,
}: {
  searchParams: Promise<PreviewSearchParams>;
}) => {
  const searchParams = await searchParamsPromise;

  const post = await getPayloadPostFromSearchParams({ searchParams });
  if (!post) {
    notFound();
  }

  const missingFields = getMissingPreviewFields(post);
  if (missingFields.length > 0) {
    return (
      <div>
        <h1>Draft is not ready to preview</h1>
        <p>The following required fields are missing:</p>
        <ul>
          {missingFields.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </ul>
      </div>
    );
  }

  const blogPostProps = await transformPostToBlogPostProps(post);
  if (!blogPostProps) {
    return <p>Could not preview this draft. Check the category and slug in Payload and save the draft.</p>;
  }

  const breadcrumbs = generateBreadcrumbs(post);

  return (
    <div>
      {breadcrumbs && <Breadcrumbs breadcrumbList={breadcrumbs} />}
      <BlogPost {...blogPostProps} isPreview />
    </div>
  );
};

export default BlogPostPreviewHandler;
