import { graphql, useStaticQuery } from "gatsby";
import PropTypes from "prop-types";
import React from "react";

// Rendered from a page's `export const Head` (Gatsby Head API).
function Seo({ description = "", lang = "en", meta = [], title, image: metaImage }) {
	const { site, preview } = useStaticQuery(
		graphql`
			query {
				site {
					siteMetadata {
						title
						description
						author
						themeColor
						keywords
						siteUrl
					}
				}
				preview: file(relativePath: { regex: "/preview/" }) {
					childImageSharp {
						fluid(maxWidth: 1280) {
							src
						}
					}
				}
			}
		`
	);

	const siteTitle = site.siteMetadata.title;
	const metaDescription = description || site.siteMetadata.description;

	const {
		childImageSharp: { fluid: defaultImage },
	} = preview;

	// Contentful returns protocol-relative URLs ("//images.ctfassets.net/...").
	const image = metaImage
		? `https:${metaImage}`
		: `${site.siteMetadata.siteUrl}${defaultImage.src}`;

	// Many page titles already end with the site name; don't append it twice.
	const fullTitle = title.endsWith(siteTitle) ? title : `${title} | ${siteTitle}`;

	const metaTags = [
		{ name: `description`, content: metaDescription },
		{ name: `theme-color`, content: site.siteMetadata.themeColor },
		{ name: `keywords`, content: site.siteMetadata.keywords.join(",") },
		{ property: `og:title`, content: title },
		{ property: `og:image`, content: image },
		{ property: `og:description`, content: metaDescription },
		{ property: `og:type`, content: `website` },
		{ name: `twitter:card`, content: `summary` },
		{ name: `twitter:creator`, content: site.siteMetadata.author },
		{ name: `twitter:title`, content: title },
		{ name: `twitter:description`, content: metaDescription },
		{
			name: `google-site-verification`,
			content: `g8Rk4od0pwwvsr8uyAce569jOBDAjJZauJ-EhIP93s4`,
		},
	].concat(meta);

	return (
		<>
			<html lang={lang} />
			<title>{fullTitle}</title>
			{metaTags.map((tag) => (
				<meta key={tag.name || tag.property} {...tag} />
			))}
		</>
	);
}

Seo.propTypes = {
	description: PropTypes.string,
	lang: PropTypes.string,
	meta: PropTypes.arrayOf(PropTypes.object),
	title: PropTypes.string.isRequired,
	image: PropTypes.string,
};

export default Seo;
