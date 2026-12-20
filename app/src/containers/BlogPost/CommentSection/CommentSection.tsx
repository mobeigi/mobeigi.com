'use client';

import {
  LeaveCommentArea,
  CommentContainer,
  CommentsArea,
  CommentBox,
  DisplayPicture,
  CommentAuthorRow,
  CommentMetaHeader,
  CommentMain,
  CommentReplyActions,
  CommentReplyForm,
  DisplayName,
  CommentContents,
  CommentThread,
  CreatedAtTime,
  CommentsContainer,
  ParentReplyContext,
  ReplyAction,
  SingleCommentContainer,
  DisplayNameWrapper,
} from './styled';
import { commentAvatarSize } from './constants';

import { CommentSectionProps } from './types';
import Image from 'next/image';
import { getRandomAnimalSvgUrl } from '@/utils/avatar';
import { countTotalCommenters, countTotalComments } from '@/utils/blog/comments';
import { Comment } from '@/types/blog';
import { useEffect, useRef, useState } from 'react';
import LeaveComment from './LeaveComment';
import { serializeLexical } from '@/payload/lexical/serializeLexical';
import { deserialize as deserializeComment } from '@/utils/blog/comments';
import { toast } from 'react-toastify';
import { Comment as PayloadComment } from '@/payload-types';
import MessageCircleSvg from '@/assets/icons/boxicons/bx-message-circle.svg';
import VerifiedBadgeSvg from '@/assets/icons/social/verified-badge.svg';
import { IconAndTextContainer, IconWrapper } from '@/styles/icon';
import { Detail, DetailIconWrapper } from '@/components/BlogSummary/styled';
import { breakpoints } from '@/styles/breakpoints';
import { SerializedCommentsForPost } from '@/types/api/commentsForPost';
import { ClientFormattedDate } from '@/components/ClientFormattedDate';
import { useClientFormattedDate } from '@/components/ClientFormattedDate';

// Visual nesting limits include the top-level comment as level 1.
const MOBILE_COMMENT_LEVEL_LIMIT = 2;
const WIDE_COMMENT_LEVEL_LIMIT = 8;

type CommentParent = Pick<Comment, 'id' | 'displayName'>;

interface CommentsProps {
  comments: Comment[];
  postId: number;
  onSuccess: (comment: PayloadComment) => void;
  commentsEnabled: boolean;
  depth?: number;
  parent?: CommentParent;
}

const Comments = ({ comments, postId, onSuccess, commentsEnabled, depth = 1, parent }: CommentsProps) => {
  if (!comments.length) {
    return null;
  }

  let indentViewports: 'all-viewports' | 'non-mobile-viewports' | undefined;
  if (depth > 1 && depth <= MOBILE_COMMENT_LEVEL_LIMIT) {
    indentViewports = 'all-viewports';
  } else if (depth > MOBILE_COMMENT_LEVEL_LIMIT && depth <= WIDE_COMMENT_LEVEL_LIMIT) {
    indentViewports = 'non-mobile-viewports';
  }

  return (
    <CommentThread data-indent={indentViewports}>
      {comments.map((comment) => {
        return (
          <li key={comment.id}>
            <SingleComment
              comment={comment}
              postId={postId}
              onSuccess={onSuccess}
              commentsEnabled={commentsEnabled}
              parent={parent}
            />
            {/* Recursively render the children comments */}
            {comment.children.length > 0 && (
              <Comments
                comments={comment.children}
                postId={postId}
                onSuccess={onSuccess}
                commentsEnabled={commentsEnabled}
                depth={depth + 1}
                parent={comment}
              />
            )}
          </li>
        );
      })}
    </CommentThread>
  );
};

interface SingleCommentProps {
  comment: Comment;
  postId: number;
  onSuccess: (comment: PayloadComment) => void;
  commentsEnabled: boolean;
  parent?: CommentParent;
}

const SingleComment = ({ comment, postId, onSuccess, commentsEnabled, parent }: SingleCommentProps) => {
  const [isReplying, setIsReplying] = useState<boolean>(false);

  const commentContentReactNode = serializeLexical(comment.content);
  const isCustomDisplayPicture = comment.displayPictureUrl !== undefined;
  const displayPictureUrl = comment.displayPictureUrl || getRandomAnimalSvgUrl(comment.emailHash);

  const handleReply = () => {
    setIsReplying(true);
  };

  const createdAtTooltipDate = useClientFormattedDate({ date: comment.createdAt, format: "d MMMM yyyy 'at' hh:mm a" });
  return (
    <SingleCommentContainer id={`comment-${comment.id}`}>
      <CommentBox>
        <DisplayPicture $isCustomDisplayPicture={isCustomDisplayPicture}>
          <Image
            src={displayPictureUrl}
            alt={`Display picture for ${comment.displayName}`}
            width={commentAvatarSize.desktop}
            height={commentAvatarSize.desktop}
            sizes={`(max-width: ${breakpoints.mobile.maxWidth}px) ${commentAvatarSize.mobile}px, ${commentAvatarSize.desktop}px`}
            quality={100}
          />
        </DisplayPicture>
        <CommentMain>
          <CommentMetaHeader>
            <CommentAuthorRow>
              <DisplayNameWrapper>
                <DisplayName>{comment.displayName}</DisplayName>
                {comment.verified && (
                  <IconWrapper data-tooltip-id="global-tooltip" data-tooltip-content="Verified">
                    <VerifiedBadgeSvg />
                  </IconWrapper>
                )}
              </DisplayNameWrapper>
              <a href={`#comment-${comment.id}`}>
                <CreatedAtTime
                  dateTime={comment.createdAt.toISOString()}
                  data-tooltip-id="global-tooltip"
                  data-tooltip-content={createdAtTooltipDate}
                >
                  <ClientFormattedDate date={comment.createdAt} format="d MMMM yyyy 'at' hh:mm a" useRelativeFormat />
                </CreatedAtTime>
              </a>
            </CommentAuthorRow>
            {parent && (
              <ParentReplyContext>
                Replying to <a href={`#comment-${parent.id}`}>{parent.displayName}</a>
              </ParentReplyContext>
            )}
          </CommentMetaHeader>
          <CommentContents>{commentContentReactNode}</CommentContents>
          {commentsEnabled && (
            <CommentReplyActions>
              <Detail>
                <ReplyAction onClick={handleReply} aria-expanded={isReplying}>
                  <IconAndTextContainer>
                    <DetailIconWrapper>
                      <MessageCircleSvg aria-hidden="true" />
                    </DetailIconWrapper>
                    <span>Reply</span>
                  </IconAndTextContainer>
                </ReplyAction>
              </Detail>
            </CommentReplyActions>
          )}
        </CommentMain>
        {isReplying && (
          <CommentReplyForm>
            <LeaveComment
              postId={postId}
              parentCommentId={comment.id}
              canCancel={true}
              onCancel={() => setIsReplying(false)}
              onSuccess={(comment) => {
                setIsReplying(false);
                onSuccess(comment);
              }}
              onError={(error: Error) => {
                console.error(error);
                toast.error(error.message);
              }}
              /* eslint-disable-next-line jsx-a11y/no-autofocus */
              autoFocus
            />
          </CommentReplyForm>
        )}
      </CommentBox>
    </SingleCommentContainer>
  );
};

export const CommentSection = ({
  comments: initialComments,
  postId,
  commentsEnabled,
  readOnly,
}: CommentSectionProps) => {
  const [comments, setComments] = useState<Array<Comment>>(initialComments);
  const scrollToCommentIdRef = useRef<string | null>(null);

  const commentCount = countTotalComments(comments);
  const commentersCount = countTotalCommenters(comments);
  const canComment = commentsEnabled && !readOnly;

  const refreshComments = async (): Promise<boolean> => {
    try {
      const response = await fetch(`/api/custom/posts/${postId}/comments`);

      if (!response.ok) {
        console.error('Failed to refresh comments. Received non-ok response.');
        toast.error('Failed to refresh comments.');
        return false;
      }

      const data = (await response.json()) as SerializedCommentsForPost;
      const deserializedComments = data.comments.map((comment) => deserializeComment(comment));
      setComments(deserializedComments);
      return true;
    } catch (error) {
      console.error('Error encountered during refresh comments:', error);
      toast.error('Failed to refresh comments.');
      return false;
    }
  };

  const onCommentAdded = async (comment: PayloadComment) => {
    toast.success('Comment published!');
    scrollToCommentIdRef.current = `#comment-${comment.id}`;

    const isRefreshSuccessful = await refreshComments();
    if (!isRefreshSuccessful) {
      scrollToCommentIdRef.current = null;
    }
  };

  /**
   * After comments refresh, scroll to the pending comment target if one exists.
   */
  useEffect(() => {
    if (!scrollToCommentIdRef.current) return;

    window.location.hash = scrollToCommentIdRef.current;
    scrollToCommentIdRef.current = null;
  }, [comments]);

  return (
    <CommentContainer>
      {canComment && (
        <LeaveCommentArea>
          <h2 id="leave-a-comment">Leave a comment</h2>
          <LeaveComment
            postId={postId}
            parentCommentId={null}
            onSuccess={(comment) => {
              void onCommentAdded(comment);
            }}
            onError={(error: Error) => {
              console.error(error);
              toast.error(error.message);
            }}
          />
        </LeaveCommentArea>
      )}
      <CommentsArea>
        <header>
          <h2 id="comments">Comments</h2>
        </header>
        {!commentsEnabled && (
          <p>Comments have been disabled for this post.{commentCount > 0 && ' Existing comments are still visible.'}</p>
        )}
        {comments.length ? (
          <>
            <p>
              Showing <strong>{commentCount}</strong> {commentCount === 1 ? 'comment' : 'comments'} from{' '}
              <strong>{commentersCount}</strong> {commentersCount === 1 ? 'commenter' : 'commenters'}.
            </p>
            <CommentsContainer>
              <Comments
                comments={comments}
                postId={postId}
                onSuccess={(comment) => {
                  void onCommentAdded(comment);
                }}
                commentsEnabled={canComment}
              />
            </CommentsContainer>
          </>
        ) : (
          commentsEnabled && <p>There are no comments yet. Be the first to add one!</p>
        )}
      </CommentsArea>
    </CommentContainer>
  );
};
