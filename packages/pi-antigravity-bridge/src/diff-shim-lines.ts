// omp >= 19 compat (ReqX fork): minimal line-diff for the local generateDiffString
// stand-in (no pi-core dependency). omp's bundled pi dropped that export.
// Display-only feature.
export function diffLines(a: string, b: string): string {
	const al = a.split("\n");
	const bl = b.split("\n");
	if (al.length * bl.length > 4_000_000) {
		return al.length === bl.length ? "(file rewritten)" : "(large file changed)";
	}
	const n = al.length;
	const m = bl.length;
	const dp: Array<number[]> = [];
	for (let i = 0; i <= n; i++) {
		dp.push(new Array<number>(m + 1).fill(0));
	}
	for (let i = n - 1; i >= 0; i--) {
		for (let j = m - 1; j >= 0; j--) {
			dp[i][j] = al[i] === bl[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
		}
	}
	const out: string[] = [];
	let i = 0;
	let j = 0;
	while (i < n && j < m) {
		if (al[i] === bl[j]) {
			i++;
			j++;
		} else if (dp[i + 1][j] >= dp[i][j + 1]) {
			out.push("- " + al[i++]);
		} else {
			out.push("+ " + bl[j++]);
		}
	}
	while (i < n) {
		out.push("- " + al[i++]);
	}
	while (j < m) {
		out.push("+ " + bl[j++]);
	}
	return out.length ? out.join("\n") : "";
}
