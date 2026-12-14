import Image from 'next/image';
import {
  HeaderRows,
  Headshot,
  PersonShowcaseSection,
  Info,
  InfoArea,
  StyledHeading,
  Tagline,
  CustomIconWrapper as IconWrapper,
} from './styled';
import MapPinSvg from '@/assets/icons/boxicons/bx-map-pin.svg';
import LanguageOutlineSvg from '@/assets/icons/misc/language-outline.svg';
import { SITE_TITLE, TAGLINE } from '@/constants/app';
import { PersonShowcaseProps } from './types';
import { IconAndTextContainer } from '@/styles/icon';
import headshot from '@public/images/avatar/mo-portrait-headshot.webp';

export const PersonShowcase = ({
  headshotWidth = '9em',
  headshotHeight = '9em',
  headingLevel = 'h2',
  prioritizeHeadshot = false,
}: PersonShowcaseProps) => (
  <PersonShowcaseSection>
    <Headshot $width={headshotWidth} $height={headshotHeight}>
      <Image
        src={headshot}
        alt="Portrait of Mo Beigi"
        fill
        sizes={headshotWidth}
        loading="eager"
        fetchPriority={prioritizeHeadshot ? 'high' : undefined}
      />
    </Headshot>
    <HeaderRows>
      <StyledHeading as={headingLevel}>{SITE_TITLE}</StyledHeading>
      <Tagline>{TAGLINE}</Tagline>
      <InfoArea>
        <Info data-tooltip-id="global-tooltip" data-tooltip-content="Location">
          <IconAndTextContainer>
            <IconWrapper>
              <MapPinSvg />
            </IconWrapper>
            <span>Sydney, Australia</span>
          </IconAndTextContainer>
        </Info>
        <Info data-tooltip-id="global-tooltip" data-tooltip-content="Languages spoken">
          <IconAndTextContainer>
            <IconWrapper>
              <LanguageOutlineSvg />
            </IconWrapper>
            <span>English, Persian (فارسی)</span>
          </IconAndTextContainer>
        </Info>
      </InfoArea>
    </HeaderRows>
  </PersonShowcaseSection>
);
