import { getSubdomain } from 'tldts';

export const getUrlLabel = (url: string, maxLength: number): string => {
  try {
    const { hostname, pathname } = new URL(url.startsWith('//') ? `https:${url}` : url);
    if (!hostname) {
      return url;
    }

    const hostnameLabel =
      getSubdomain(hostname, { allowPrivateDomains: true }) === 'www' ? hostname.slice('www.'.length) : hostname;
    const labelWithPath = hostnameLabel + pathname.replace(/\/+$/, '');
    return labelWithPath.length <= maxLength ? labelWithPath : hostnameLabel;
  } catch {
    return url;
  }
};
