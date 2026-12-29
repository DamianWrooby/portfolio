import 'jest-styled-components';

import { render, screen } from '@testing-library/react';
import React from 'react';
import { ThemeProvider } from 'styled-components';

import { theme } from '../../../../theme/mainTheme';
import Header from '../Header';

// GSAP is stubbed out so nothing animates: the test sees the page as it is
// before GSAP runs (server-rendered HTML, before hydration).
jest.mock('gsap', () => {
	const timeline = () => {
		const tl = new Proxy({}, { get: () => () => tl });
		return tl;
	};
	return {
		__esModule: true,
		default: { registerPlugin: jest.fn(), set: jest.fn(), timeline },
	};
});
jest.mock('gsap/ScrollTrigger', () => ({
	__esModule: true,
	default: { create: () => ({ kill: jest.fn() }) },
}));

jest.mock('../BackgroundImages/FirstLayerImg', () => () => (
	<div data-testid="first-layer" />
));
jest.mock('../BackgroundImages/SecondLayerImg', () => () => (
	<div data-testid="second-layer" />
));
jest.mock('../BackgroundImages/SecondLayerBg', () => () => (
	<div data-testid="second-layer-bg" />
));

const wrapperOf = testId => screen.getByTestId(testId).parentElement;

describe('Header hero layers before GSAP runs', () => {
	beforeEach(() => {
		render(
			<ThemeProvider theme={theme}>
				<Header lang="en" />
			</ThemeProvider>,
		);
	});

	it.each(['second-layer', 'second-layer-bg'])(
		'%s starts hidden in CSS so it cannot cover the first layer',
		testId => {
			const wrapper = wrapperOf(testId);
			expect(wrapper).toHaveStyleRule('opacity', '0');
			expect(wrapper).toHaveStyleRule('visibility', 'hidden');
		},
	);

	it('dark backdrop behind the layers has its colour applied', () => {
		// HeaderBackground is rendered right after the last image layer.
		const backdrop = wrapperOf('second-layer').nextElementSibling;
		expect(backdrop).toHaveStyleRule('background-color', '#040e18');
		expect(backdrop).toHaveStyleRule('z-index', '-1');
	});

	it('first layer is visible from the start', () => {
		const wrapper = wrapperOf('first-layer');
		expect(wrapper).not.toHaveStyleRule('opacity', '0');
		expect(wrapper).not.toHaveStyleRule('visibility', 'hidden');
	});
});
