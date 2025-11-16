import { useEffect, useMemo, useState } from 'react';
import { debounce } from '../utils/debounce';

type Props = {
	defaultValue?: string;
	onChange: (value: string) => void;
	onSubmit: (value: string) => void;
	placeholder?: string;
};

export default function SearchBar({ defaultValue = '', onChange, onSubmit, placeholder }: Props) {
	const [value, setValue] = useState(defaultValue);

	const debounced = useMemo(() => debounce(onChange, 300), [onChange]);

	useEffect(() => {
		debounced(value);
	}, [value, debounced]);

	return (
		<form
			className="searchbar"
			onSubmit={(e) => {
				e.preventDefault();
				onSubmit(value.trim());
			}}
		>
			<input
				aria-label="Search repositories"
				className="input"
				type="text"
				value={value}
				onChange={(e) => setValue(e.target.value)}
				placeholder={placeholder ?? 'Search repositories (e.g. react language:ts)'}
				autoFocus
			/>
			<button className="btn" type="submit" aria-label="Search">
				Search
			</button>
		</form>
	);
}


