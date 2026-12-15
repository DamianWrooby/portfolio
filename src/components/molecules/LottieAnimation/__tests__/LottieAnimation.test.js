import { render, screen } from "@testing-library/react";
import React from "react";

import LottieAnimation from "../LottieAnimation";

jest.mock("gsap", () => ({ __esModule: true, default: { from: jest.fn() } }));

jest.mock("lottie-react", () => ({
	Lottie: (props) => (
		<div
			data-testid="lottie"
			data-loop={String(props.loop)}
			data-autoplay={String(props.autoplay)}
			data-src={JSON.stringify(props.src)}
			data-aspect={props.rendererSettings?.preserveAspectRatio}
			style={props.style}
		/>
	),
}));

const gsap = require("gsap").default;
const animationData = { v: "5.7.0", layers: [] };

describe("LottieAnimation", () => {
	beforeEach(() => gsap.from.mockClear());

	it("renders lottie-react with the animation data, looping and autoplaying", () => {
		render(<LottieAnimation animationData={animationData} />);
		const el = screen.getByTestId("lottie");
		expect(el.getAttribute("data-src")).toBe(JSON.stringify(animationData));
		expect(el.getAttribute("data-loop")).toBe("true");
		expect(el.getAttribute("data-autoplay")).toBe("true");
		expect(el.getAttribute("data-aspect")).toBe("xMidYMid slice");
	});

	it("uses 400x400 by default and honours custom width/height", () => {
		const { rerender } = render(<LottieAnimation animationData={animationData} />);
		expect(screen.getByTestId("lottie").style.width).toBe("400px");
		expect(screen.getByTestId("lottie").style.height).toBe("400px");

		rerender(<LottieAnimation animationData={animationData} width={250} height={180} />);
		expect(screen.getByTestId("lottie").style.width).toBe("250px");
		expect(screen.getByTestId("lottie").style.height).toBe("180px");
	});

	it("registers the scroll-in gsap animation on the wrapper", () => {
		render(<LottieAnimation animationData={animationData} />);
		expect(gsap.from).toHaveBeenCalledTimes(1);
		const [target, vars] = gsap.from.mock.calls[0];
		expect(target).toBe(screen.getByTestId("lottie").parentElement);
		expect(vars.scrollTrigger.trigger).toBe(target);
	});
});
