import type { SearchResponse } from '../types';
import { SimpleCache } from '../utils/cache';

const API_BASE = 'https://api.github.com';
const PER_PAGE = 20;
const cache = new SimpleCache<Response>(60_000); // 1 minute cache

function getAuthToken(): string | undefined {
	// Prefer Vite env var; fallback to localStorage for local testing.
	// Do NOT commit tokens to the repo.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const envToken = (import.meta as any).env?.VITE_GITHUB_TOKEN as string | undefined;
	if (envToken && envToken.trim()) return envToken.trim();
	try {
		const lsToken = localStorage.getItem('gh_token') ?? '';
		return lsToken.trim() || undefined;
	} catch {
		return undefined;
	}
}

export type SearchParams = {
	q: string;
	page: number;
	sort?: 'stars' | 'forks' | 'updated';
	order?: 'desc' | 'asc';
	per_page?: number;
};

function parseRepoSpecifier(input: string): { owner: string; repo: string } | null {
	const trimmed = input.trim();
	// Match full GitHub URL
	const urlMatch = trimmed.match(/^https?:\/\/github\.com\/([^/\s]+)\/([^/\s?#]+)(?:[?#].*)?$/i);
	if (urlMatch) {
		return { owner: urlMatch[1], repo: urlMatch[2].replace(/\.git$/i, '') };
	}
	// Match owner/repo short form
	const shortMatch = trimmed.match(/^([^/\s]+)\/([^/\s?#]+)$/);
	if (shortMatch) {
		return { owner: shortMatch[1], repo: shortMatch[2].replace(/\.git$/i, '') };
	}
	return null;
}

export async function searchRepos(params: SearchParams): Promise<SearchResponse> {
	const perPage = params.per_page ?? PER_PAGE;
	const repoSpec = parseRepoSpecifier(params.q);
	const query = new URLSearchParams({
		q: params.q || 'stars:>100',
		per_page: String(perPage),
		page: String(Math.max(1, params.page)),
		sort: params.sort ?? 'stars',
		order: params.order ?? 'desc'
	});

	const url = repoSpec
		? `${API_BASE}/repos/${encodeURIComponent(repoSpec.owner)}/${encodeURIComponent(repoSpec.repo)}`
		: `${API_BASE}/search/repositories?${query.toString()}`;

	const cached = cache.get(url);
	if (cached) {
		const json = await cached.clone().json();
		if (repoSpec) {
			return { total_count: 1, incomplete_results: false, items: [json] as unknown as SearchResponse['items'] };
		}
		return json as SearchResponse;
	}

	const token = getAuthToken();
	const res = await fetch(url, {
		headers: {
			Accept: 'application/vnd.github+json',
			...(token ? { Authorization: `Bearer ${token}` } : {})
		}
	});

	if (!res.ok) {
		// Try to provide a friendlier message for rate limits
		let details = '';
		try {
			details = await res.text();
		} catch {
			// ignore
		}
		// If user pasted a repo URL/owner-repo and it returned 404, try a search fallback
		if (res.status === 404 && repoSpec) {
			const searchUrl = `${API_BASE}/search/repositories?q=${encodeURIComponent(
				`${repoSpec.owner}/${repoSpec.repo}`
			)}&per_page=5`;
			const fallback = await fetch(searchUrl, {
				headers: {
					Accept: 'application/vnd.github+json',
					...(token ? { Authorization: `Bearer ${token}` } : {})
				}
			});
			if (fallback.ok) {
				const data = (await fallback.json()) as SearchResponse;
				cache.set(searchUrl, fallback.clone());
				return data;
			}
		}
		if (res.status === 403) {
			const remaining = res.headers.get('x-ratelimit-remaining');
			const reset = res.headers.get('x-ratelimit-reset');
			let resetMsg = '';
			if (reset) {
				const dt = new Date(parseInt(reset, 10) * 1000);
				resetMsg = ` Rate limit resets at ${dt.toLocaleTimeString()}.`;
			}
			const hint = token
				? 'You are authenticated but still rate-limited. Please wait for reset.'
				: 'Add a GitHub token to increase rate limits.';
			throw new Error(
				`GitHub API error 403 (rate limited). Remaining: ${remaining ?? '0'}.${resetMsg} ${hint}`
			);
		}
		throw new Error(`GitHub API error ${res.status}: ${details}`);
	}

	cache.set(url, res.clone());
	const data = await res.json();
	if (repoSpec) {
		return { total_count: 1, incomplete_results: false, items: [data] as unknown as SearchResponse['items'] };
	}
	return data as SearchResponse;
}


