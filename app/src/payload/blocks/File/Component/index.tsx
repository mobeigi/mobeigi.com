import { formatFilesize } from 'payload/shared';
import BiohazardSvg from '@/assets/icons/boxicons/bx-biohazard.svg';
import CheckShieldSvg from '@/assets/icons/boxicons/bx-check-shield.svg';
import ExclamationShieldSvg from '@/assets/icons/boxicons/bx-exclamation-shield.svg';
import QuestionMarkCircleSvg from '@/assets/icons/boxicons/bx-question-mark-circle.svg';
import CopyButton from '@/components/CopyButton';
import { fileRisks } from '@/payload/collections/Files/fileRisk';
import type { FileBlock as FileBlockType } from '@/payload-types';
import { FileDownloadButton } from './FileDownloadButton';
import {
  CopyableFileValue,
  FileCard,
  FileChecksum,
  FileChecksumField,
  FileDetails,
  FileField,
  FileFieldLabel,
  FileFieldValue,
  FileHeader,
  FileIcon,
  FileMetrics,
  FileName,
  FilePassword,
  FileRiskField,
  FileRiskLabel,
  FileRiskValue,
  FileSizeField,
  FileTitle,
} from './styled';

const riskIcons = {
  unknown: QuestionMarkCircleSvg,
  safe: CheckShieldSvg,
  'potentially-unwanted': ExclamationShieldSvg,
  malicious: BiohazardSvg,
};

const passwordPreviewLength = 16;

export const FileBlock = ({ file, inline }: FileBlockType & { inline?: boolean }) => {
  if (typeof file !== 'object' || !file?.url) return null;

  const { filename, filePassword, filesize, mimeType, sha256, title, url } = file;
  if (inline) {
    return (
      <a href={url} download>
        {title || filename || 'Download file'}
      </a>
    );
  }

  const risk = file.risk ?? 'unknown';
  const { label: riskLabel, description: riskDescription } = fileRisks[risk];
  const RiskIcon = riskIcons[risk];
  const passwordCharacters = Array.from(filePassword ?? '');
  const passwordPreview =
    passwordCharacters.length > passwordPreviewLength
      ? `${passwordCharacters.slice(0, passwordPreviewLength).join('')}…`
      : filePassword;

  return (
    <FileCard>
      <FileHeader>
        <FileIcon aria-hidden="true" />
        <FileName>
          <strong>{filename || title || 'File download'}</strong>
          {filename && title && filename !== title && <FileTitle>{title}</FileTitle>}
        </FileName>
        <FileDownloadButton url={url} filename={filename} />
      </FileHeader>
      <FileDetails>
        <FileMetrics $hasPassword={Boolean(filePassword)}>
          {filesize != null && (
            <FileSizeField>
              <FileFieldLabel>File size</FileFieldLabel>
              <FileFieldValue>{formatFilesize(filesize)}</FileFieldValue>
            </FileSizeField>
          )}
          {mimeType && (
            <FileField>
              <FileFieldLabel>MIME type</FileFieldLabel>
              <FileFieldValue>{mimeType}</FileFieldValue>
            </FileField>
          )}
          {filePassword && (
            <FileField>
              <FileFieldLabel>Password</FileFieldLabel>
              <CopyableFileValue>
                <FilePassword data-tooltip-id="global-tooltip" data-tooltip-content={filePassword}>
                  {passwordPreview}
                </FilePassword>
                <CopyButton value={filePassword} label="Copy password" />
              </CopyableFileValue>
            </FileField>
          )}
          <FileRiskField>
            <FileFieldLabel>Risk</FileFieldLabel>
            <FileRiskValue
              data-risk={risk}
              data-tooltip-id="global-tooltip"
              data-tooltip-content={riskDescription}
              aria-description={riskDescription}
              tabIndex={0}
            >
              <FileRiskLabel>{riskLabel}</FileRiskLabel>
              <RiskIcon aria-hidden="true" />
            </FileRiskValue>
          </FileRiskField>
        </FileMetrics>
        {sha256 && (
          <FileChecksumField>
            <FileFieldLabel>SHA-256</FileFieldLabel>
            <CopyableFileValue>
              <FileChecksum>{sha256}</FileChecksum>
              <CopyButton value={sha256} label="Copy SHA-256 checksum" />
            </CopyableFileValue>
          </FileChecksumField>
        )}
      </FileDetails>
    </FileCard>
  );
};
