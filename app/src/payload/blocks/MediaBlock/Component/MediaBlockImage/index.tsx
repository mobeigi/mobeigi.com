import { type MediaBlock as MediaBlockType, Media } from '@/payload-types';
import Image from 'next/image';
import ThemedPicture from '@/components/ThemedPicture';
import { Picture } from '@/components/ThemedPicture/types';
import { getDimensionProps } from '../utils';

// Payload appends a trailing slash to local upload URLs, which breaks Next.js's SVG detection.
// Remove this helper and its calls after upgrading to a release that fixes https://github.com/payloadcms/payload/issues/19292.
const normalizeMediaFileUrl = (url: string) => url?.replace(/^(\/api\/media\/file\/[^/?#]+)\/(?=[?#]|$)/, '$1') ?? url;

export const MediaBlockImage = ({ mediaDark, mediaLight, widthOverride, heightOverride }: MediaBlockType) => {
  const mediaDarkData = mediaDark as Media;

  const darkDimensions = getDimensionProps(mediaDarkData, widthOverride, heightOverride);

  if (mediaLight) {
    const mediaLightData = mediaLight as Media;
    const lightDimensions = getDimensionProps(mediaLightData, widthOverride, heightOverride);

    const darkPicture: Picture = {
      src: normalizeMediaFileUrl(mediaDarkData.url!),
      width: darkDimensions.width,
      height: darkDimensions.height,
      alt: mediaDarkData.alt,
      style: darkDimensions.style,
    };

    const lightPicture: Picture = {
      src: normalizeMediaFileUrl(mediaLightData.url!),
      width: lightDimensions.width,
      height: lightDimensions.height,
      alt: mediaLightData.alt,
      style: lightDimensions.style,
    };

    return <ThemedPicture dark={darkPicture} light={lightPicture} />;
  } else {
    return (
      // Dark is our default style
      <Image
        src={normalizeMediaFileUrl(mediaDarkData.url!)}
        alt={mediaDarkData.alt}
        width={darkDimensions.width}
        height={darkDimensions.height}
        style={darkDimensions.style}
        quality={100}
      />
    );
  }
};
