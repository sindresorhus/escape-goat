import test from 'node:test';
import assert from 'node:assert/strict';
import {htmlEscape, htmlUnescape} from './index.js';

test('htmlEscape', () => {
	assert.equal(htmlEscape('&<>"\''), '&amp;&lt;&gt;&quot;&#39;');
	assert.equal(htmlEscape('🦄 & 🐐'), '🦄 &amp; 🐐');
	assert.equal(htmlEscape('Hello <em>World</em>'), 'Hello &lt;em&gt;World&lt;/em&gt;');
});

test('htmlUnescape', () => {
	assert.equal(htmlUnescape('&amp;&lt;&gt;&quot;&#39;'), '&<>"\'');
	assert.equal(htmlUnescape('&#039;'), '\'');
	assert.equal(htmlUnescape('🦄 &amp; 🐐'), '🦄 & 🐐');
	assert.equal(htmlUnescape('Hello &lt;em&gt;World&lt;/em&gt;'), 'Hello <em>World</em>');
});

test('htmlEscape & htmlUnescape', () => {
	assert.equal(htmlUnescape(htmlEscape('&<>"\'')), '&<>"\'');
	assert.equal(htmlUnescape(htmlEscape('&quot;')), '&quot;');
});

test('htmlEscape as template tag', () => {
	assert.equal(htmlEscape`foobarz${'&<>"\''}`, 'foobarz&amp;&lt;&gt;&quot;&#39;');
	assert.equal(htmlEscape`🦄 ${'&'} 🐐`, '🦄 &amp; 🐐');
	assert.equal(htmlEscape`Hello <em><>${'<>'}</em>`, 'Hello <em><>&lt;&gt;</em>');
});

test('htmlEscape as template tag with non-strings', () => {
	assert.equal(htmlEscape`foobarz${undefined}`, 'foobarzundefined');
	assert.equal(htmlEscape`🦄 ${true}`, '🦄 true');
	assert.equal(htmlEscape`Hello <em><>${1}</em>`, 'Hello <em><>1</em>');
});

test('htmlUnescape as template tag', () => {
	assert.equal(htmlUnescape`foobarz${'&amp;&lt;&gt;&quot;&#39;'}`, 'foobarz&<>"\'');
	assert.equal(htmlUnescape`🦄 ${'&amp;'} 🐐`, '🦄 & 🐐');
	assert.equal(htmlUnescape`Hello <em><>${'&lt;&gt;'}</em>`, 'Hello <em><><></em>');
});

test('htmlUnescape as template tag on non-strings', () => {
	assert.equal(htmlUnescape`foobarz${undefined}`, 'foobarzundefined');
	assert.equal(htmlUnescape`🦄 ${true}`, '🦄 true');
	assert.equal(htmlUnescape`Hello <em><>${1}</em>`, 'Hello <em><>1</em>');
});

test('htmlEscape & htmlUnescape as template tags', () => {
	const input = '&<>"\'';
	const actual = htmlUnescape`${htmlEscape`${input}`}`;
	assert.equal(actual, input);
});

test('throws on invalid input', () => {
	assert.throws(() => htmlEscape(['<svg/onload=alert()>', '1']), TypeError);
	assert.throws(() => htmlEscape({0: '<b>'}), TypeError);
	assert.throws(() => htmlEscape({0: '<b>', raw: []}), TypeError);
	assert.throws(() => htmlEscape(1), TypeError);
	assert.throws(() => htmlEscape(null), TypeError);
	assert.throws(() => htmlUnescape(['&lt;b&gt;']), TypeError);
	assert.throws(() => htmlUnescape(undefined), TypeError);
});

test('template tags with invalid escape sequences', () => {
	assert.equal(htmlEscape`\unicode ${'<'} \xyz`, String.raw`\unicode &lt; \xyz`);
	assert.equal(htmlUnescape`\unicode ${'&lt;'} \xyz`, String.raw`\unicode < \xyz`);
});
