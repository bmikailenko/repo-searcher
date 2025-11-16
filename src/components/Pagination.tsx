type Props = {
	page: number;
	perPage: number;
	total: number;
	onChange: (page: number) => void;
};

export default function Pagination({ page, perPage, total, onChange }: Props) {
	const totalPages = Math.max(1, Math.ceil(total / perPage));
	const hasPrev = page > 1;
	const hasNext = page < totalPages;

	const pageWindow = getPageWindow(page, totalPages);

	return (
		<nav className="pagination" aria-label="Pagination">
			<button className="btn ghost" disabled={!hasPrev} onClick={() => onChange(page - 1)}>
				Prev
			</button>
			<ul className="pages">
				{pageWindow.map((p, idx) =>
					p === -1 ? (
						<li key={`gap-${idx}`} className="gap">
							…
						</li>
					) : (
						<li key={p}>
							<button
								className={p === page ? 'btn current' : 'btn ghost'}
								aria-current={p === page ? 'page' : undefined}
								onClick={() => onChange(p)}
							>
								{p}
							</button>
						</li>
					)
				)}
			</ul>
			<button className="btn ghost" disabled={!hasNext} onClick={() => onChange(page + 1)}>
				Next
			</button>
		</nav>
	);
}

function getPageWindow(page: number, totalPages: number): number[] {
	const windowSize = 5;
	const pages: number[] = [];
	const start = Math.max(1, page - Math.floor(windowSize / 2));
	const end = Math.min(totalPages, start + windowSize - 1);

	if (start > 1) {
		pages.push(1);
		if (start > 2) pages.push(-1);
	}

	for (let p = start; p <= end; p++) pages.push(p);

	if (end < totalPages) {
		if (end < totalPages - 1) pages.push(-1);
		pages.push(totalPages);
	}
	return pages;
}


