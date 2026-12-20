import { render } from '@testing-library/react';
import { useStaticQuery } from 'gatsby';
import React from 'react';

import FirstLayerImg from '../FirstLayerImg';
import SecondLayerBg from '../SecondLayerBg';
import SecondLayerImg from '../SecondLayerImg';

jest.mock('gatsby');

const imageFile = name => ({
	childImageSharp: {
		gatsbyImageData: {
			layout: 'fullWidth',
			width: 1920,
			height: 1280,
			images: {
				fallback: {
					src: `/static/${name}-1920.png`,
					srcSet: `/static/${name}-750.png 750w,/static/${name}-1920.png 1920w`,
					sizes: '(min-aspect-ratio: 3/2) 100vw, 150vh',
				},
				sources: [
					{
						srcSet: `/static/${name}-750.avif 750w,/static/${name}-1920.avif 1920w`,
						type: 'image/avif',
						sizes: '(min-aspect-ratio: 3/2) 100vw, 150vh',
					},
				],
			},
		},
	},
});

// GatsbyImage renders a small inline <script> for native lazy loading; React
// warns about script tags when rendering on the client. Expected, so silence it.
beforeAll(() => {
	const original = console.error;
	jest.spyOn(console, 'error').mockImplementation((msg, ...rest) => {
		if (String(msg).includes('Encountered a script tag')) return;
		original(msg, ...rest);
	});
});
afterAll(() => console.error.mockRestore());

describe('hero background layers', () => {
	it.each([
		['FirstLayerImg', FirstLayerImg, 'realFace'],
		['SecondLayerImg', SecondLayerImg, 'robotFace'],
		['SecondLayerBg', SecondLayerBg, 'codePattern'],
	])(
		'%s renders its full-size image eagerly and keeps the wrapper className',
		(_, Layer, key) => {
			useStaticQuery.mockReturnValue({ [key]: imageFile(key) });
			const { container } = render(<Layer className="layer-under-test" />);

			const wrapper = container.firstChild;
			expect(wrapper.classList.contains('layer-under-test')).toBe(true);
			expect(wrapper.classList.contains('gatsby-image-wrapper')).toBe(true);

			const img = container.querySelector('img[data-main-image]');
			expect(img).not.toBeNull();
			expect(img.getAttribute('alt')).toBe('');
			expect(img.getAttribute('loading')).toBe('eager');
			const srcs = ['src', 'data-src', 'srcset', 'data-srcset']
				.map(a => img.getAttribute(a))
				.join(' ');
			expect(srcs).toContain(`/static/${key}-1920.png`);
			expect(
				container.querySelector("source[type='image/avif']"),
			).not.toBeNull();
		},
	);

	it('sizes the face and robot layers with CSS, not a state-driven objectFit prop', () => {
		// GatsbyImage ignores objectFit changes after hydration, so the
		// contain/cover switch must not be passed as an inline style that
		// differs between server and client.
		for (const [Layer, key] of [
			[FirstLayerImg, 'realFace'],
			[SecondLayerImg, 'robotFace'],
		]) {
			useStaticQuery.mockReturnValue({ [key]: imageFile(key) });
			const { container, unmount } = render(<Layer />);
			const img = container.querySelector('img[data-main-image]');
			expect(img.style.objectFit).not.toBe('contain');
			unmount();
		}
	});
});
