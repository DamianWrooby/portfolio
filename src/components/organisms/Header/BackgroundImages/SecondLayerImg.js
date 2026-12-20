import { graphql, useStaticQuery } from 'gatsby';
import { getImage } from 'gatsby-plugin-image';
import React from 'react';

import LayerImage from './LayerImage';

// Revealed by the header scroll timeline, so it must be decoded before the
// animation runs rather than lazily on scroll. contain/cover comes from CSS in
// LayerImage; `sizes` as in FirstLayerImg (3:2 image covering a 100vh layer).
const SecondLayerImg = ({ className }) => {
	const data = useStaticQuery(graphql`
		query {
			robotFace: file(relativePath: { eq: "header-1.png" }) {
				childImageSharp {
					gatsbyImageData(
						quality: 90
						layout: FULL_WIDTH
						placeholder: NONE
						formats: [AUTO, WEBP, AVIF]
						sizes: "(min-aspect-ratio: 3/2) 100vw, 150vh"
					)
				}
			}
		}
	`);

	const image = getImage(data.robotFace);

	return (
		<LayerImage
			className={className}
			image={image}
			alt=""
			role="presentation"
			loading="eager"
			style={{ width: '100%', height: '100%' }}
		/>
	);
};

export default SecondLayerImg;
