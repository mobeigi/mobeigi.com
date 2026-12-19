'use client';

import styled, { css } from 'styled-components';
import FileSvg from '@/assets/icons/boxicons/bx-file-detail.svg';
import { breakpoints } from '@/styles/breakpoints';
import { Shrinkwrap } from '@/styles/shrinkwrap';

export const FileCard = styled.div`
  margin-block: 1em;
  border: 1px solid var(--theme-container-accent);
  border-inline-start: 0.22em solid var(--theme-status-primary-base);
  border-radius: 0.4em;
  background: var(--theme-container-background);
`;

export const FileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75em;
  padding: 0.85em 1em;

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    flex-wrap: wrap;
  }
`;

export const FileIcon = styled(FileSvg)`
  flex: none;
  inline-size: 2.6em;
  block-size: 2.6em;
  padding: 0.55em;
  border-radius: 0.35em;
  fill: currentColor;
`;

export const FileName = styled.div`
  flex: 1;
  min-inline-size: 0;
  overflow-wrap: anywhere;
`;

export const FileTitle = styled.span`
  display: block;
  color: var(--theme-text-subtle);
  font-size: 0.85em;
`;

export const FileDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6em;
  padding: 0.65em 1em 0.8em;
  border-block-start: 1px solid var(--theme-container-accent);
  overflow-wrap: anywhere;
`;

export const FileField = styled.div`
  min-inline-size: 0;
`;

export const FileSizeField = styled(FileField)``;

interface FileMetricsProps {
  $hasPassword: boolean;
}

export const FileMetrics = styled.dl<FileMetricsProps>`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6em 1em;
  margin: 0;

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    column-gap: 0.5em;

    ${({ $hasPassword }) =>
      $hasPassword
        ? css`
            grid-template-columns: repeat(2, minmax(0, 1fr));
          `
        : css`
            display: flex;
            justify-content: space-between;

            > ${FileSizeField} {
              flex: none;
              max-inline-size: 25%;
            }
          `}
  }
`;

export const FileFieldLabel = styled.dt`
  color: var(--theme-text-subtle);
  font-size: 0.85em;
`;

export const FileFieldValue = styled.dd`
  margin: 0;
`;

export const CopyableFileValue = styled(FileFieldValue)`
  display: flex;
  align-items: center;
  gap: 0.5em;
`;

export const FilePassword = styled.span`
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre;
`;

export const FileRiskField = styled(FileField)`
  container-type: inline-size;
  /* Inline-size containment prevents Risk from contributing its intrinsic width to the flex row. */
  flex: 0 0 min(38%, 11em);

  &:only-child {
    flex-grow: 1;
  }
`;

const fileRiskIconSize = '1.1em';
const fileRiskGap = '0.25em';

export const FileRiskLabel = styled(Shrinkwrap).attrs({
  limit: `calc(100cqi - ${fileRiskIconSize} - ${fileRiskGap})`,
})``;

export const FileRiskValue = styled(FileFieldValue)`
  display: inline-flex;
  max-inline-size: 100%;
  align-items: center;
  gap: ${fileRiskGap};

  > svg {
    inline-size: ${fileRiskIconSize};
    block-size: ${fileRiskIconSize};
    flex: none;
    fill: currentColor;
  }

  &[data-risk='safe'] {
    color: var(--theme-status-success-base);
  }

  &[data-risk='potentially-unwanted'] {
    color: var(--theme-status-warning-base);
  }

  &[data-risk='malicious'] {
    color: var(--theme-status-error-base);
  }
`;

export const FileChecksumField = styled.dl`
  margin: 0;
`;

export const FileChecksum = styled.code`
  min-inline-size: 0;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 0.8em;
  overflow-wrap: anywhere;
  white-space: normal;
`;
