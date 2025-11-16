import type { Repo } from '../types';

type Props = {
	repos: Repo[];
	loading?: boolean;
};

export default function RepoList({ repos, loading }: Props) {
	if (loading) {
		return (
			<ul className="list">
				{Array.from({ length: 6 }).map((_, i) => (
					<li key={i} className="card skeleton">
						<div className="row">
							<div className="avatar skeleton-block" />
							<div className="col grow">
								<div className="skeleton-line w-60" />
								<div className="skeleton-line w-90" />
							</div>
						</div>
					</li>
				))}
			</ul>
		);
	}

	if (!repos.length) {
		return <div className="empty">No repositories found. Try another query.</div>;
	}

	return (
		<ul className="list">
			{repos.map((r) => (
				<li key={r.id} className="card">
					<div className="row">
						<img className="avatar" src={r.owner.avatar_url} alt={`${r.owner.login} avatar`} />
						<div className="col grow">
							<a className="name" href={r.html_url} target="_blank" rel="noreferrer">
								{r.full_name}
							</a>
							<p className="desc">{r.description ?? 'No description provided.'}</p>
							<div className="meta">
								<span title="Stars">★ {r.stargazers_count.toLocaleString()}</span>
								<span>{r.language ?? '—'}</span>
								<span>Updated {new Date(r.updated_at).toLocaleDateString()}</span>
							</div>
						</div>
					</div>
				</li>
			))}
		</ul>
	);
}


