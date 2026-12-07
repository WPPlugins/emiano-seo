/* global document, URL, MutationObserver */
(function () {
	'use strict';
	document.querySelectorAll('.emiano-seo-metabox').forEach(function (box) {
		var tablist = box.querySelector('[role="tablist"]');
		var tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
		function activateTab(activeTab) {
			tabs.forEach(function (tab) {
				var selected = tab === activeTab;
				tab.setAttribute('aria-selected', selected ? 'true' : 'false');
				tab.tabIndex = selected ? 0 : -1;
				box.querySelector('#' + tab.getAttribute('aria-controls')).hidden = !selected;
			});
		}
		tabs.forEach(function (tab, index) {
			tab.addEventListener('click', function () {
				activateTab(tab);
			});
			tab.addEventListener('keydown', function (event) {
				var next;
				switch (event.key) {
					case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
					case 'ArrowRight': next = (index + 1) % tabs.length; break;
					case 'Home': next = 0; break;
					case 'End': next = tabs.length - 1; break;
					default: return;
				}
				event.preventDefault();
				activateTab(tabs[next]);
				tabs[next].focus();
			});
		});
		activateTab(tabs[0]);
		tablist.hidden = false;
		var canonical = box.querySelector('#emiano-seo-field-canonical');
		if (canonical) {
			function validateCanonical() {
				var value = canonical.value.trim();
				var valid = value === '';
				if (/^https?:\/\//i.test(value)) {
					try {
						var url = new URL(value);
						valid = (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname !== '';
					} catch (error) {
						valid = false;
					}
				}
				box.querySelector('#emiano-seo-field-canonical-error').hidden = valid;
				canonical.setAttribute('aria-invalid', valid ? 'false' : 'true');
			}
			canonical.addEventListener('input', validateCanonical);
			validateCanonical();
		}
		var data = JSON.parse(box.getAttribute('data-emiano-seo'));
		function replace(template) {
			var text = template.replace(/%[a-z_]+%/g, function (token) {
				return Object.prototype.hasOwnProperty.call(data.values, token) ? data.values[token] : token;
			});
			text = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
			var separator = data.values['%sep%'] || '';
			if (separator !== '') {
				var pattern = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
				text = text.replace(new RegExp('(?:' + pattern + ')(?:\\s*(?:' + pattern + '))+', 'g'), function () { return separator; });
				text = text.replace(new RegExp('^(?:' + pattern + ')\\s*|\\s*(?:' + pattern + ')$', 'g'), '');
			}
			return text.trim();
		}
		['title', 'description'].forEach(function (field) {
			var input = box.querySelector('#emiano-seo-field-' + field);
			var count = box.querySelector('[data-count="' + field + '"]');
			function update() {
				var value = replace(input.value.trim() ? input.value : data.templates[field]);
				var length = Array.from(value).length;
				var minimum = count.getAttribute('data-min');
				var maximum = count.getAttribute('data-max');
				var range = minimum !== '' ? minimum + '–' + maximum : maximum;
				count.textContent = length + (range !== '' ? ' / ' + range : '');
				count.classList.toggle('emiano-seo-out-of-range', (minimum !== '' && length < Number(minimum)) || (maximum !== '' && length > Number(maximum)));
				box.querySelector('[data-preview="' + field + '"]').textContent = value;
			}
			input.addEventListener('input', update);
			update();
		});
		var config = window.emianoSeoXPreview;
		var xPreview = box.querySelector('.emiano-seo-x-preview');
		if (!config || !xPreview) { return; }
		var xCard = xPreview.querySelector('.emiano-seo-x-card');
		var xImage = xPreview.querySelector('img');
		var imageField = box.querySelector('.emiano-seo-image-field');
		var contentInput = document.querySelector('#content');
		var large = config.x_card === 'summary_large_image';
		xCard.classList.toggle('emiano-seo-x-large', large);
		xPreview.querySelector('.emiano-seo-x-domain').textContent = config.domain;
		function imageUrl(value) {
			try {
				if (!value) { return ''; }
				var url = new URL(value, data.permalink || document.baseURI);
				return /^https?:$/.test(url.protocol) ? url.href : '';
			} catch (error) { return ''; }
		}
		function editorState() {
			var state = { featured: data.featured_image || '', content: data.content || '' };
			var editor = window.wp && window.wp.data && window.wp.data.select('core/editor');
			if (editor && editor.getEditedPostAttribute) {
				var id = Number(editor.getEditedPostAttribute('featured_media')) || 0;
				state.content = editor.getEditedPostContent();
				state.featured = id === Number(data.featured_id) ? state.featured : '';
				// Read media already loaded by WordPress; do not initiate requests.
				var core = window.wp.data.select('core');
				if (id && core) {
					var media;
					if (core.hasFinishedResolution('getEntityRecord', ['postType', 'attachment', id])) {
						media = core.getEntityRecord('postType', 'attachment', id);
					} else if (core.hasFinishedResolution('getMedia', [id])) {
						media = core.getMedia(id);
					}
					if (media) { state.featured = media.source_url || ''; }
				}
				if (id && window.wp.media) {
					var attachment = window.wp.media.attachment(id);
					state.featured = attachment.get('url') || state.featured;
				}
				if (!id) { state.featured = ''; }
			} else {
				var featured = document.querySelector('#postimagediv img');
				state.featured = featured ? featured.getAttribute('src') : '';
				var tiny = window.tinymce && window.tinymce.get('content');
				state.content = tiny && !tiny.isHidden() ? tiny.getContent() : (contentInput ? contentInput.value : state.content);
			}
			return state;
		}
		function updateX() {
			['title', 'description'].forEach(function (field) {
				var social = box.querySelector('#emiano-seo-field-og-' + field).value;
				var search = box.querySelector('#emiano-seo-field-' + field).value;
				xPreview.querySelector('.emiano-seo-x-' + field).textContent = replace(social.trim() ? social : (search.trim() ? search : data.templates[field]));
			});
			var selected = imageField.querySelector('img');
			var state = editorState();
			var src = selected && !selected.hidden ? selected.getAttribute('src') : '';
			src = src || state.featured;
			if (!src && config.image_fallback === 'first_image') {
				// A detached template parses HTML without loading content images.
				var template = document.createElement('template');
				template.innerHTML = state.content;
				var first = template.content.querySelector('img');
				src = first ? imageUrl(first.getAttribute('src') || '') : '';
				if (first && !first.getAttribute('src')) { src = ''; }
			}
			src = imageUrl(src || config.default_image || '');
			if (src && xImage.getAttribute('src') !== src) { xImage.src = src; }
			if (!src) { xImage.removeAttribute('src'); }
			xImage.hidden = !src;
		}
		box.addEventListener('input', updateX);
		box.addEventListener('change', updateX);
		new MutationObserver(updateX).observe(imageField, { subtree: true, attributes: true, attributeFilter: ['src', 'hidden', 'value'] });
		var featuredBox = document.querySelector('#postimagediv');
		if (featuredBox) { new MutationObserver(updateX).observe(featuredBox, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); }
		if (contentInput) { contentInput.addEventListener('input', updateX); contentInput.addEventListener('change', updateX); }
		function bindTiny(editor) {
			if (editor.id === 'content') { editor.on('input change SetContent Undo Redo', updateX); }
		}
		if (window.tinymce) {
			window.tinymce.on('AddEditor', function (event) { bindTiny(event.editor); });
			Array.from(window.tinymce.editors || []).forEach(bindTiny);
		}
		if (window.wp && window.wp.data) { window.wp.data.subscribe(updateX); }
		updateX();
		xPreview.hidden = false;

	});
}());
