'use client';

import styled, { css } from 'styled-components';
import { DetailContainer } from '@/components/BlogSummary/styled';
import { breakpoints } from '@/styles/breakpoints';
import { IconWrapperButton } from '@/styles/icon';
import { subtleLinkStyles } from '@/styles/link';
import { commentAvatarSize } from './constants';

export const CommentContainer = styled.div``;

export const LeaveCommentArea = styled.section``;

export const CommentsArea = styled.section`
  --display-picture-size: ${commentAvatarSize.desktop}px;

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    --display-picture-size: ${commentAvatarSize.mobile}px;
  }
`;

export const CommentThread = styled.ul``;

export const SingleCommentContainer = styled.article`
  position: relative;

  /* Adjust scroll margin to compensate for fixed header */
  scroll-margin-top: var(--scroll-margin-top-offset);
`;

export const CommentBox = styled.div`
  display: grid;
  grid-template-columns: var(--display-picture-size) minmax(0, 1fr);
  column-gap: 0.75em;
  row-gap: 1em;

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    column-gap: 0.57em;
  }
`;

export const CommentReplyForm = styled.div`
  grid-column: 2;
`;

interface DisplayPictureProps {
  $isCustomDisplayPicture: boolean;
}

export const DisplayPicture = styled.div<DisplayPictureProps>`
  align-self: start;

  img {
    display: block;
    width: var(--display-picture-size);
    height: var(--display-picture-size);

    ${({ $isCustomDisplayPicture }) => $isCustomDisplayPicture && 'border-radius: 50%;'}
  }
`;

export const CommentMain = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const CommentMetaHeader = styled.header`
  margin-block-end: 0.625em;
  line-height: 1.2;
  overflow-wrap: anywhere;
`;

export const CommentAuthorRow = styled.div`
  display: flex;
  align-items: baseline;
  column-gap: 0.4em;
  flex-wrap: wrap;
`;

export const DisplayNameWrapper = styled.span`
  display: flex;
  align-items: center;
  gap: 0.2em;
  min-width: 0;
`;

export const DisplayName = styled.span`
  font-weight: bold;
`;

export const CreatedAtTime = styled.time`
  color: var(--theme-text-subtle);
`;

export const CommentReplyActions = styled(DetailContainer)`
  margin-block-start: 0.625em;
`;

export const CommentContents = styled.div`
  word-break: break-word;

  > :first-child {
    margin-block-start: 0;
  }

  &:has(+ ${CommentReplyActions}) > :last-child {
    margin-block-end: 0;
  }
`;

export const ParentReplyContext = styled.p`
  margin: 0;
  color: var(--theme-text-subtle);
  font-size: 0.85em;
  overflow-wrap: anywhere;
`;

export const ReplyAction = styled(IconWrapperButton)`
  ${subtleLinkStyles}
  line-height: normal;
`;

const wideReplyIndent = 'clamp(32px, 3.5vw, 44px)';
const commentGap = '1.25em';
const avatarCenter = 'calc(var(--display-picture-size) / 2)';
const threadLineWidth = '1px';
const threadBorder = `${threadLineWidth} solid var(--theme-container-accent)`;

const replyIndentStyles = (indent: string) => css`
  padding-inline-start: ${indent};

  > li::before {
    inset-inline-start: calc(${avatarCenter} - ${indent});
    inline-size: calc(${indent} - ${avatarCenter} + 3px);
    border-end-start-radius: calc(${indent} - ${avatarCenter}) 12px;
  }
`;

export const CommentsContainer = styled.div`
  ${CommentThread} {
    position: relative;
    margin: 0;
    padding-inline-start: 0;

    > li {
      position: relative;
      list-style-type: none;
      padding: ${commentGap} 0 0;
    }
  }

  ${CommentThread}[data-indent] {
    ${replyIndentStyles(wideReplyIndent)}

    @supports (width: round(1px, 1px)) {
      ${replyIndentStyles(`round(${wideReplyIndent}, 1px)`)}
    }

    /* Keep the parent rail running through the full reply subtree. */
    &::before {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-start: ${avatarCenter};
      border-inline-start: ${threadBorder};
      pointer-events: none;
    }

    /* Curve into the upper quarter of the reply avatar. The last few pixels reach its rounded edge. */
    > li::before {
      content: '';
      position: absolute;
      inset-block-start: 0;
      block-size: calc(${commentGap} + var(--display-picture-size) / 4 + ${threadLineWidth});
      box-sizing: border-box;
      border-inline-start: ${threadBorder};
      border-block-end: ${threadBorder};
      pointer-events: none;
    }
  }

  ${CommentThread} > li:has(> ${CommentThread}[data-indent]) > ${SingleCommentContainer}::before {
    content: '';
    position: absolute;
    /* Meet the matching border on the reply list without a subpixel gap. */
    inset-block: var(--display-picture-size) -${threadLineWidth};
    inset-inline-start: ${avatarCenter};
    border-inline-start: ${threadBorder};
    pointer-events: none;
  }

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    ${CommentThread}[data-indent='all-viewports'] {
      ${replyIndentStyles('24px')}
    }

    ${CommentThread}[data-indent='non-mobile-viewports'] {
      padding-inline-start: 0;

      &::before,
      > li::before {
        content: none;
      }
    }

    ${CommentThread} > li:has(> ${CommentThread}[data-indent='non-mobile-viewports']) > ${SingleCommentContainer}::before {
      content: none;
    }
  }
`;
