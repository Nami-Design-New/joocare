import { BRAND_NAME_PATTERN } from '../constants';

type BrandHighlightProps = {
  text: string;
};

/** Renders text with every mention of the brand name in the primary color. */
export default function BrandHighlight({ text }: BrandHighlightProps) {
  // The pattern has one capture group, so split() puts the matches at odd indexes.
  return text.split(BRAND_NAME_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="text-primary">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
