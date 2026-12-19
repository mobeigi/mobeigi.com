import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { saveAs } from 'file-saver';
import { formatFilesize } from 'payload/shared';
import { renderToStaticMarkup } from 'react-dom/server';
import { toast } from 'react-toastify';
import type { File } from '@/payload-types';
import { FileBlock } from '.';

jest.mock('@/assets/icons/boxicons/bx-arrow-in-down-square-half.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-biohazard.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-check-shield.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-file-detail.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-check.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-copy.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-exclamation-shield.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-question-mark-circle.svg', () => () => <svg />);
jest.mock('@/assets/icons/boxicons/bx-x.svg', () => () => <svg />);
jest.mock('file-saver', () => ({ saveAs: jest.fn() }));
jest.mock('payload/shared', () => ({ formatFilesize: jest.fn().mockReturnValue('2MB') }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const file: File = {
  id: 1,
  filename: 'example.tar.gz',
  title: 'Example archive',
  filesize: 2_400_000,
  mimeType: 'application/gzip',
  risk: 'unknown',
  url: '/uploads/files/example.tar.gz',
  createdAt: '',
  updatedAt: '',
};

describe('FileBlock', () => {
  it('keeps inline files as titled download links', () => {
    render(<FileBlock file={file} blockType="file" inline />);

    const link = screen.getByRole('link', { name: 'Example archive' });
    expect(link.getAttribute('href')).toBe(file.url);
    expect(link.hasAttribute('download')).toBe(true);
    expect(screen.queryByText('File size')).toBeNull();
  });

  it('renders a plain download link as the no-JavaScript fallback', () => {
    const html = renderToStaticMarkup(<FileBlock file={file} blockType="file" />);
    const document = new DOMParser().parseFromString(html, 'text/html');
    const link = document.querySelector('noscript > a');

    expect(link?.getAttribute('href')).toBe(file.url);
    expect(link?.hasAttribute('download')).toBe(true);
    expect(link?.textContent).toBe('Download');
  });

  it('shows available metadata and hides the checksum row for older files', () => {
    const { risk: _risk, ...legacyFile } = file;
    render(<FileBlock file={legacyFile as File} blockType="file" />);

    expect(screen.getByText('example.tar.gz')).toBeTruthy();
    expect(screen.getByText('2MB')).toBeTruthy();
    expect(formatFilesize).toHaveBeenCalledWith(file.filesize);
    expect(screen.getByText('application/gzip')).toBeTruthy();
    expect(screen.getByText('Unknown').closest('dl')).toBeTruthy();
    expect(screen.queryByText('SHA-256')).toBeNull();
    expect(screen.queryByText('Password')).toBeNull();
  });

  it('shows the password as plain text and puts the risk icon after the label in the details', () => {
    const filePassword = ' pass <&> ';
    const download = { ...file, filePassword, risk: 'potentially-unwanted' } as const;
    render(<FileBlock file={download} blockType="file" />);

    const password = screen.getByText('pass <&>');
    expect(password.textContent).toBe(filePassword);
    expect(password.closest('dd')?.previousElementSibling?.textContent).toBe('Password');
    const risk = screen.getByText('Potentially Unwanted');
    expect(risk.closest('dl')).toBeTruthy();
    expect(risk.closest('dd')?.lastElementChild?.localName).toBe('svg');
    expect(risk.closest('div')?.previousElementSibling?.querySelector('dt')?.textContent).toBe('Password');
    expect(screen.getByRole('button', { name: 'Download example.tar.gz' })).toBeTruthy();
  });

  it.each([
    ['unknown', 'Unknown', 'This file has not been checked for safety.'],
    ['safe', 'Safe', 'This file has been checked and no known threats were found.'],
    ['potentially-unwanted', 'Potentially Unwanted', 'This file may contain unwanted software or behaviours.'],
    ['malicious', 'Malicious', 'This file is known to be malicious.'],
  ] as const)('shares one focusable tooltip between the %s label and icon', (risk, label, description) => {
    render(<FileBlock file={{ ...file, risk }} blockType="file" />);

    const target = screen.getByText(label).closest('dd');
    expect(target?.querySelector('svg')).toBeTruthy();
    expect(target?.tabIndex).toBe(0);
    expect(target?.getAttribute('data-tooltip-id')).toBe('global-tooltip');
    expect(target?.getAttribute('data-tooltip-content')).toBe(description);
  });

  it('disables Download while fetching and saves the completed file with a success toast', async () => {
    let finishResponse!: (response: Response) => void;
    const pendingResponse = new Promise<Response>((resolve) => {
      finishResponse = resolve;
    });
    const fetchFile = jest.fn().mockReturnValue(pendingResponse);
    Object.defineProperty(globalThis, 'fetch', { configurable: true, value: fetchFile });

    render(<FileBlock file={file} blockType="file" />);
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Download example.tar.gz' });
    fireEvent.click(button);

    expect(fetchFile).toHaveBeenCalledWith(file.url);
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(toast.success).not.toHaveBeenCalled();

    const blob = new Blob(['file contents']);
    finishResponse({ ok: true, blob: () => Promise.resolve(blob) } as Response);

    await waitFor(() => expect(button.disabled).toBe(false));
    expect(saveAs).toHaveBeenCalledWith(blob, file.filename);
    expect(toast.success).toHaveBeenCalledWith('File was downloaded successfully.');
  });

  it('shows an error and re-enables Download when the file cannot be fetched', async () => {
    const fetchFile = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    Object.defineProperty(globalThis, 'fetch', { configurable: true, value: fetchFile });

    render(<FileBlock file={file} blockType="file" />);
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Download example.tar.gz' });
    fireEvent.click(button);

    await waitFor(() => expect(button.disabled).toBe(false));
    expect(saveAs).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith('File could not be downloaded.');
  });

  it('copies the full checksum and reports success', async () => {
    const sha256 = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } });

    render(<FileBlock file={{ ...file, sha256 }} blockType="file" />);

    expect(screen.getByText(sha256)).toBeTruthy();
    const copyButton = screen.getByRole('button', { name: 'Copy SHA-256 checksum' });
    expect(copyButton.textContent).toBe('');
    fireEvent.click(copyButton);
    expect(writeText).toHaveBeenCalledWith(sha256);
    expect(await screen.findByText('Copied')).toBeTruthy();
  });

  it('shows only the first 16 characters of a long password but copies the complete value', async () => {
    const filePassword = '0123456789abcdef0123456789abcdef';
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } });

    render(<FileBlock file={{ ...file, filePassword }} blockType="file" />);

    const preview = screen.getByText('0123456789abcdef…');
    expect(preview.getAttribute('data-tooltip-id')).toBe('global-tooltip');
    expect(preview.getAttribute('data-tooltip-content')).toBe(filePassword);
    fireEvent.click(screen.getByRole('button', { name: 'Copy password' }));
    expect(writeText).toHaveBeenCalledWith(filePassword);
    expect(await screen.findByText('Copied')).toBeTruthy();
  });
});
