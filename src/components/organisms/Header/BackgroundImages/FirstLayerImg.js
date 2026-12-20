import { graphql, useStaticQuery } from 'gatsby';
import { getImage } from 'gatsby-plugin-image';
import React from 'react';

import LayerImage from './LayerImage';

// Hero layer, so it is the LCP element: loaded eagerly and never lazy.
// Unlike the other two layers this uses a BLURRED placeholder: GatsbyImage
// ships the real <img> at opacity 0 and reveals it from JS, so with
// placeholder: NONE nothing at all painted here until hydration. The blurred
// base64 is inlined in the SSR HTML and paints with no JS. The other layers
// keep NONE because GSAP holds them at opacity 0 until the scroll scene runs,
// long after JS has loaded, so a placeholder there is only wasted bytes.
// Migrated off gatsby-background-image (unmaintained, declares gatsby ^2-^4).
// contain/cover now comes from CSS in LayerImage. `sizes` matches the drawn
// width: the 3:2 image covers a 100vh layer, so on screens narrower than 3:2
// it is drawn 150vh wide, wider than the viewport.
const FirstLayerImg = ({ className }) => {
	const data = useStaticQuery(graphql`
		query {
			realFace: file(relativePath: { eq: "first-layer.png" }) {
				childImageSharp {
					gatsbyImageData(
						quality: 90
						layout: FULL_WIDTH
						placeholder: BLURRED
						formats: [AUTO, WEBP, AVIF]
						sizes: "(min-aspect-ratio: 3/2) 100vw, 150vh"
					)
				}
			}
		}
	`);

	const image = getImage(data.realFace);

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

export default FirstLayerImg;
