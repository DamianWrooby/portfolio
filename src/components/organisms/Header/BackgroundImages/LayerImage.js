import { GatsbyImage } from 'gatsby-plugin-image';
import styled from 'styled-components';

// Full-size hero layer: the image covers the layer on smaller screens and fits
// (contain) on wide screens, anchored to the left.
//
// This is CSS rather than a `objectFit` prop driven by state: GatsbyImage does
// not re-apply objectFit/objectPosition after hydration, so a value that
// changes on the client (e.g. from a media-query hook) never reaches the <img>
// and phones were left on `contain`. !important beats the inline styles
// GatsbyImage writes on its <img> elements.
const LayerImage = styled(GatsbyImage)`
	img {
		object-fit: cover !important;
		object-position: left center !important;
	}

	@media (min-width: 1200px) {
		img {
			object-fit: contain !important;
		}
	}
`;

export default LayerImage;
