// omp >= 19.4 compat (ReqX fork): omp's bundled pi-coding-agent exports neither
// getSettingsListTheme nor getTheme. The /moa menu builds its lists inside
// ctx.ui.custom((tui, theme, ...)), so the theme is passed in instead.
// Colour mapping ported from the last published getSettingsListTheme.
import type { Theme } from "@earendil-works/pi-coding-agent";
import type { SettingsListTheme } from "omp-pi-tui-compat";

type Paint = (text: string) => string;

const plain = (text: string): string => text;

/** Apply a theme colour; falls back to the plain text if the active theme lacks that key. */
function paint(theme: Theme, apply: (t: Theme) => Paint): Paint {
	return (text: string) => {
		try {
			return apply(theme)(text);
		} catch {
			return text;
		}
	};
}

export function getSettingsListTheme(theme: Theme | undefined): SettingsListTheme & {
	heading: (text: string, active?: boolean) => string;
	section: (text: string, active?: boolean) => string;
	hovered: (text: string) => string;
} {
	const extra = {
		heading: (text: string, _active?: boolean) => text,
		section: (text: string, _active?: boolean) => text,
		hovered: plain,
	};
	if (!theme) {
		return { label: plain, value: plain, description: plain, cursor: "> ", hint: plain, ...extra };
	}
	const accent = paint(theme, (t) => (s) => t.fg("accent", s));
	const muted = paint(theme, (t) => (s) => t.fg("muted", s));
	const dim = paint(theme, (t) => (s) => t.fg("dim", s));
	const dirty = paint(theme, (t) => (s) => (t.fg as (k: string, s: string) => string)("statusLineGitDirty", s));
	// label / value take (text, selected, hovered) in the original; SettingsList passes (text, selected).
	return {
		label: (text: string, selected?: boolean, hovered?: boolean): string =>
			hovered ? dirty(text) : selected ? accent(text) : text,
		value: (text: string, selected?: boolean, hovered?: boolean): string =>
			hovered ? dirty(text) : selected ? accent(text) : muted(text),
		description: dim,
		cursor: accent("> "),
		hint: dim,
		heading: (text: string, active?: boolean): string =>
			active
				? paint(theme, (t) => (s) => t.fg("dim", t.underline(s)))(text)
				: paint(theme, (t) => (s) => t.fg("muted", t.bold(t.underline(s))))(text),
		section: (text: string, active?: boolean): string =>
			active ? paint(theme, (t) => (s) => t.fg("accent", t.bold(s)))(text) : muted(text),
		hovered: paint(theme, (t) => (s) => t.bg("selectedBg", s)),
	};
}
