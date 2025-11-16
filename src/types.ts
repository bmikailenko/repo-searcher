export type Repo = {
	id: number;
	name: string;
	full_name: string;
	html_url: string;
	description: string | null;
	stargazers_count: number;
	owner: {
		login: string;
		avatar_url: string;
		html_url: string;
	};
	language: string | null;
	updated_at: string;
};

export type SearchResponse = {
	total_count: number;
	incomplete_results: boolean;
	items: Repo[];
};


