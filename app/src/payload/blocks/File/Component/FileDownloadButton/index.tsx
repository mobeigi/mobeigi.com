'use client';

import { useState } from 'react';
import { saveAs } from 'file-saver';
import ClipLoader from 'react-spinners/ClipLoader';
import { toast } from 'react-toastify';
import { SpinnerOverlay } from '@/styles/spinner';
import { DownloadButton, DownloadIcon, DownloadLabel, DownloadWithoutScript } from './styled';
import type { FileDownloadButtonProps } from './types';

export const FileDownloadButton = ({ url, filename }: FileDownloadButtonProps) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const label = filename ? `Download ${filename}` : 'Download file';

  const download = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Download failed (HTTP ${response.status})`);

      saveAs(await response.blob(), filename ?? undefined);
      toast.success('File was downloaded successfully.');
    } catch {
      toast.error('File could not be downloaded.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <DownloadButton
        type="button"
        disabled={isDownloading}
        aria-busy={isDownloading}
        aria-label={label}
        onClick={() => void download()}
      >
        <DownloadLabel $isVisible={!isDownloading}>
          <DownloadIcon aria-hidden="true" />
          Download
        </DownloadLabel>
        {isDownloading && (
          <SpinnerOverlay>
            <ClipLoader size="1em" />
          </SpinnerOverlay>
        )}
      </DownloadButton>
      <DownloadWithoutScript>
        <a href={url} download aria-label={label}>
          Download
        </a>
      </DownloadWithoutScript>
    </>
  );
};
