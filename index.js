// Multiple `.replaceAll()` calls are actually faster than one call with a replacer function, see #2.
const _htmlEscape = string => string
	.replaceAll('&', '&amp;') // Must happen first or else it will escape other just-escaped characters.
	.replaceAll('"', '&quot;')
	.replaceAll('\'', '&#39;')
	.replaceAll('<', '&lt;')
	.replaceAll('>', '&gt;');

const _htmlUnescape = htmlString => htmlString
	.replaceAll('&gt;', '>')
	.replaceAll('&lt;', '<')
	.replaceAll('&#039;', '\'')
	.replaceAll('&#39;', '\'')
	.replaceAll('&quot;', '"')
	.replaceAll('&amp;', '&'); // Must happen last or else it will unescape other characters in the wrong order.

const transform = (replace, input, values) => {
	if (typeof input === 'string') {
		return replace(input);
	}

	if (!Array.isArray(input) || !Array.isArray(input.raw)) {
		throw new TypeError(`Expected a string or a template literal, got \`${typeof input}\``);
	}

	// Template parts with invalid escape sequences have no cooked value, so fall back to the raw value.
	const strings = input.map((string, index) => string ?? input.raw[index]);
	return String.raw({raw: strings}, ...values.map(value => replace(String(value))));
};

export function htmlEscape(strings, ...values) {
	return transform(_htmlEscape, strings, values);
}

export function htmlUnescape(strings, ...values) {
	return transform(_htmlUnescape, strings, values);
}
