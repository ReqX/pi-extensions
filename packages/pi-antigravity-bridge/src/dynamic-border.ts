// omp >= 19.4 compat (ReqX fork): stand-in for the DynamicBorder that omp <= 17.x
// exported from its bundled pi-coding-agent and that omp 19.4 dropped.
//
// This package uses it one way only: added EMPTY to a Container at the top and bottom
// of an overlay to frame the content (see artifacts-ui.ts / tasks-ui.ts), i.e. as a
// full-width horizontal rule with an optional colour function. It renders exactly that,
// in the component shape omp still accepts.
import { Container } from "omp-pi-tui-compat";

export class DynamicBorder extends Container {
	private readonly color?: (s: string) => string;

	constructor(color?: (s: string) => string) {
		super();
		this.color = typeof color === "function" ? color : undefined;
	}

	override render(width: number): string[] {
		const line = "─".repeat(Math.max(0, width | 0));
		return [this.color ? this.color(line) : line];
	}
}
