import { useCallback, useEffect, useMemo, useState } from 'react';
import SearchBar from './components/SearchBar';
import RepoList from './components/RepoList';
import Pagination from './components/Pagination';
import { searchRepos } from './api/github';
import type { Repo } from './types';

const PER_PAGE = 20;

export default function App() {
	const [theme, setTheme] = useState<'light' | 'dark'>(() => {
		const saved = localStorage.getItem('theme');
		if (saved === 'light' || saved === 'dark') return saved;
		return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	});
	const [query, setQuery] = useState('react language:ts');
	const [page, setPage] = useState(1);
	const [total, setTotal] = useState(0);
	const [repos, setRepos] = useState<Repo[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// apply theme
	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme);
		localStorage.setItem('theme', theme);
	}, [theme]);

	const currentTitle = useMemo(() => {
		const count = total.toLocaleString();
		return `${count} results`;
	}, [total]);

	const runSearch = useCallback(
		async (q: string, p: number) => {
			if (!q.trim()) {
				setRepos([]);
				setTotal(0);
				return;
			}
			setLoading(true);
			setError(null);
			try {
				const res = await searchRepos({ q, page: p, per_page: PER_PAGE, sort: 'stars', order: 'desc' });
				setRepos(res.items);
				setTotal(Math.min(res.total_count, 1000)); // GitHub caps pagination at 1000 results
			} catch (e) {
				setError((e as Error).message);
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	useEffect(() => {
		runSearch(query, page);
	}, [query, page, runSearch]);

	return (
		<div className="container">
			<header className="header">
				<div className="logo">GitHub Repo Search</div>
				<div className="theme-toggle">
					<span className="theme-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
					<button
						type="button"
						className={`switch ${theme === 'dark' ? 'on' : ''}`}
						aria-label="Toggle dark mode"
						onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
					/>
				</div>
				<SearchBar
					defaultValue={query}
					onChange={(v) => {
						setQuery(v);
					}}
					onSubmit={(v) => {
						setPage(1);
						setQuery(v);
					}}
				/>
			</header>

			<main>
				<div className="toolbar">
					<div className="title">{currentTitle}</div>
				</div>
				{error ? <div className="error">Error: {error}</div> : null}
				<RepoList repos={repos} loading={loading} />
			</main>

			<footer className="footer">
				<Pagination page={page} perPage={PER_PAGE} total={total} onChange={setPage} />
			</footer>
		</div>
	);
}


