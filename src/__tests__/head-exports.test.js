import React from "react";

jest.mock("gatsby");
jest.mock("lottie-react", () => ({ Lottie: () => null }));
jest.mock("../components/atoms/Seo/Seo", () => ({
	__esModule: true,
	default: jest.fn(() => null),
}));

// gsap's ScrollTrigger touches matchMedia when the pages are imported; jsdom lacks it.
window.matchMedia =
	window.matchMedia ||
	((query) => ({
		matches: false,
		media: query,
		addListener() {},
		removeListener() {},
		addEventListener() {},
		removeEventListener() {},
	}));

const Seo = require("../components/atoms/Seo/Seo").default;

// Calls a page's Head export and returns the props it hands to <Seo>.
const seoPropsOf = (Head, args = {}) => {
	const element = Head(args);
	expect(element.type).toBe(Seo);
	return element.props;
};

describe("page Head exports", () => {
	it.each([
		["../pages/index.en", { title: "Programming portfolio" }],
		["../pages/index.pl", { title: "Portfolio programistyczne", lang: "pl" }],
		["../pages/404", { title: "404: Not found" }],
		["../pages/blog.en", { title: "Blog articles | Damian Wróblewski | Frontend Developer" }],
		["../pages/blog.pl", { title: "Artykuły blogowe | Damian Wróblewski | Frontend Developer", lang: "pl" }],
		["../pages/pl/404", { title: "404: Nie znaleziono", lang: "pl" }],
		["../pages/projects.pl", { lang: "pl" }],
		["../pages/websites.pl", { title: "Projekty stron internetowych | Damian Wróblewski | Frontend Developer", lang: "pl" }],
	])("%s exports Head with the right Seo props", (path, expected) => {
		const { Head } = require(path);
		expect(seoPropsOf(Head)).toMatchObject(expected);
	});
});

describe("template Head exports", () => {
	it("tags: builds title and description from pageContext", () => {
		const { Head } = require("../templates/tags");
		expect(seoPropsOf(Head, { pageContext: { tag: "react", language: "pl" } })).toEqual({
			title: "Tag: react | Damian Wróblewski | Frontend Developer",
			description: 'Strona zawierająca wszystkie posty z tagiem "react"',
			lang: "pl",
		});
		expect(
			seoPropsOf(Head, { pageContext: { tag: "gatsby", language: "en" } }).description
		).toBe('Page containing all posts tagged with "gatsby"');
	});
});
