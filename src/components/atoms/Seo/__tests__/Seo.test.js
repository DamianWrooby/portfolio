/**
 * @jest-environment node
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useStaticQuery } from "gatsby";
import Seo from "../Seo";

jest.mock("gatsby");

const SITE_TITLE = "Damian Wróblewski | Frontend Developer";

const mockQueryData = {
	site: {
		siteMetadata: {
			title: SITE_TITLE,
			description: "A test site description",
			author: "Test Author",
			themeColor: "#16FFFF",
			keywords: ["portfolio", "developer"],
			siteUrl: "https://example.com",
		},
	},
	preview: {
		childImageSharp: {
			fluid: { src: "/static/preview.jpg" },
		},
	},
};

const renderHead = (props) => renderToStaticMarkup(<Seo {...props} />);
const metaContent = (html, attr, key) => {
	const m = html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`));
	return m && m[1];
};

describe("Seo (Gatsby Head API)", () => {
	beforeEach(() => {
		useStaticQuery.mockReturnValue(mockQueryData);
	});

	it("appends the site title to the page title", () => {
		const html = renderHead({ title: "Programming portfolio" });
		expect(html).toContain(`<title>Programming portfolio | ${SITE_TITLE}</title>`);
	});

	it("does not append the site title twice when the title already ends with it", () => {
		const html = renderHead({ title: `Blog articles | ${SITE_TITLE}` });
		expect(html).toContain(`<title>Blog articles | ${SITE_TITLE}</title>`);
	});

	it("keeps og:title and twitter:title as the raw page title", () => {
		const html = renderHead({ title: "My Page" });
		expect(metaContent(html, "property", "og:title")).toBe("My Page");
		expect(metaContent(html, "name", "twitter:title")).toBe("My Page");
	});

	it("sets the html lang attribute (en by default)", () => {
		expect(renderHead({ title: "x" })).toContain('<html lang="en">');
		expect(renderHead({ title: "x", lang: "pl" })).toContain('<html lang="pl">');
	});

	it("falls back to the site description, or uses a custom one", () => {
		const fallback = renderHead({ title: "x" });
		expect(metaContent(fallback, "name", "description")).toBe("A test site description");
		expect(metaContent(fallback, "property", "og:description")).toBe("A test site description");

		const custom = renderHead({ title: "x", description: "Custom description" });
		expect(metaContent(custom, "name", "description")).toBe("Custom description");
		expect(metaContent(custom, "name", "twitter:description")).toBe("Custom description");
	});

	it("uses https for protocol-relative Contentful images", () => {
		const html = renderHead({ title: "x", image: "//images.ctfassets.net/abc/shot.png" });
		expect(metaContent(html, "property", "og:image")).toBe(
			"https://images.ctfassets.net/abc/shot.png"
		);
	});

	it("uses the default preview image from siteUrl when no image is given", () => {
		const html = renderHead({ title: "x" });
		expect(metaContent(html, "property", "og:image")).toBe(
			"https://example.com/static/preview.jpg"
		);
	});

	it("renders the site-wide meta tags", () => {
		const html = renderHead({ title: "x" });
		expect(metaContent(html, "name", "theme-color")).toBe("#16FFFF");
		expect(metaContent(html, "name", "keywords")).toBe("portfolio,developer");
		expect(metaContent(html, "name", "twitter:creator")).toBe("Test Author");
		expect(metaContent(html, "property", "og:type")).toBe("website");
		expect(metaContent(html, "name", "google-site-verification")).toBeTruthy();
	});

	it("passes extra meta tags through", () => {
		const html = renderHead({ title: "x", meta: [{ name: "robots", content: "noindex" }] });
		expect(metaContent(html, "name", "robots")).toBe("noindex");
	});
});
