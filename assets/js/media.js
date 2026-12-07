/* global document, wp */
(function () {
	'use strict';
	document.querySelectorAll('.emiano-seo-image-field').forEach(function (field) {
		var frame;
		var input = field.querySelector('input');
		var preview = field.querySelector('img');
		var previewFrame = field.querySelector('.emiano-seo-image-preview');
		var placeholder = previewFrame.querySelector('.dashicons');
		var remove = field.querySelector('.emiano-seo-image-remove');
		var logoUrl = field.querySelector('.emiano-seo-logo-url');

		function showPlaceholder() {
			preview.removeAttribute('src');
			preview.hidden = true;
			previewFrame.classList.remove('has-image');
			placeholder.hidden = false;
		}

		function updateLogoPreview() {
			if (input.value && input.value !== '0') {
				return;
			}
			var url = logoUrl.value.trim();
			if (url && window.emianoSeoIsValidUrl(url)) {
				preview.src = url;
				preview.hidden = false;
				previewFrame.classList.add('has-image');
				placeholder.hidden = true;
			} else {
				showPlaceholder();
			}
		}

		if (logoUrl) {
			logoUrl.addEventListener('input', updateLogoPreview);
			preview.addEventListener('error', function () {
				if (!input.value || input.value === '0') {
					showPlaceholder();
				}
			});
			if (preview.getAttribute('src') && preview.complete && !preview.naturalWidth && (!input.value || input.value === '0')) {
				showPlaceholder();
			}
		}

		field.querySelector('.emiano-seo-image-select').addEventListener('click', function () {
			if (!frame) {
				frame = wp.media({ library: { type: 'image' }, multiple: false });
				frame.on('select', function () {
					var image = frame.state().get('selection').first().toJSON();
					input.value = image.id;
					preview.src = image.sizes && image.sizes.medium ? image.sizes.medium.url : image.url;
					preview.hidden = false;
					previewFrame.classList.add('has-image');
					placeholder.hidden = true;
					remove.hidden = false;
				});
			}
			frame.open();
		});
		remove.addEventListener('click', function () {
			input.value = '0';
			if (logoUrl) {
				updateLogoPreview();
			} else {
				showPlaceholder();
			}
			remove.hidden = true;
		});
	});
}());
