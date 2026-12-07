(function () {
	'use strict';

	var profileFields = document.querySelector('table.emiano-seo-profile-fields');
	var descriptionRow = document.querySelector('tr.user-description-wrap');

	if (profileFields && descriptionRow) {
		var previousRow = descriptionRow;
		profileFields.querySelectorAll('tr').forEach(function (row) {
			previousRow.parentNode.insertBefore(row, previousRow.nextSibling);
			previousRow = row;
		});
		profileFields.remove();
	}

	window.emianoSeoIsValidUrl = function (value) {
		var url = value.trim();
		if (!url) {
			return true;
		}
		if (!/^https?:\/\//.test(url)) {
			return false;
		}
		try {
			return !!new URL(url).hostname;
		} catch (error) {
			return false;
		}
	};

	document.querySelectorAll('.emiano-seo-logo-url, #emiano-seo-field-parent_url').forEach(function (input) {
		var warning = document.getElementById(input.getAttribute('aria-describedby'));
		function checkUrl() {
			warning.hidden = window.emianoSeoIsValidUrl(input.value);
		}
		input.addEventListener('input', checkUrl);
		checkUrl();
	});

	['org_same_as', 'parent_same_as', 'user_same_as'].forEach(function (field) {
		var textarea = document.getElementById('emiano-seo-field-' + field);
		var warning = document.getElementById('emiano-seo-field-' + field + '-warning');

		if (!textarea || !warning) {
			return;
		}

		function checkProfileUrls() {
			var hasInvalidLine = textarea.value.split(/\r\n|\r|\n/).some(function (line) {
				return !window.emianoSeoIsValidUrl(line);
			});
			warning.hidden = !hasInvalidLine;
		}

		textarea.addEventListener('input', checkProfileUrls);
		checkProfileUrls();
	});

	var nav = document.querySelector('.emiano-seo-nav');
	var currentTab = nav && nav.querySelector('[aria-current="page"]');

	if (currentTab) {
		var navBounds = nav.getBoundingClientRect();
		var tabBounds = currentTab.getBoundingClientRect();
		var left = navBounds.left + nav.clientLeft;
		var right = left + nav.clientWidth;

		if (tabBounds.left < left) {
			nav.scrollLeft += tabBounds.left - left;
		} else if (tabBounds.right > right) {
			nav.scrollLeft += tabBounds.right - right;
		}
	}

	var separator = document.getElementById('emiano-seo-separator');
	var customSeparator = document.getElementById('emiano-seo-custom-separator');

	if (separator && customSeparator) {
		separator.addEventListener('change', function () {
			customSeparator.hidden = separator.value !== 'custom';
		});
	}

	document.querySelectorAll('input[name="emiano_seo_settings[org_type]"]').forEach(function (radio) {
		radio.addEventListener('change', function () {
			if (radio.checked) {
				document.querySelectorAll('.emiano-seo-org-only').forEach(function (field) {
					field.hidden = radio.value === 'Person';
				});
			}
		});
	});

	var customLastmod = document.getElementById('emiano-seo-field-sitemap-lastmod-field');
	var customLastmodHelp = document.getElementById('emiano-seo-field-sitemap-lastmod-help');

	if (customLastmod && customLastmodHelp) {
		document.querySelectorAll('input[name="emiano_seo_settings[sitemap_lastmod]"]').forEach(function (radio) {
			radio.addEventListener('change', function () {
				if (radio.checked) {
					customLastmod.hidden = radio.value !== 'custom_field';
					customLastmodHelp.hidden = radio.value !== 'custom_field';
				}
			});
		});
	}

	document.querySelectorAll('[data-emiano-seo-copy]').forEach(function (button) {
		var label = button.textContent;
		var timer;

		function fallbackCopy(url) {
			var textarea = document.createElement('textarea');
			textarea.value = url;
			textarea.style.position = 'fixed';
			textarea.style.opacity = '0';
			document.body.appendChild(textarea);
			textarea.select();
			try {
				return document.execCommand('copy');
			} finally {
				textarea.remove();
				button.focus();
			}
		}

		button.addEventListener('click', async function () {
			var url = button.dataset.emianoSeoCopy;
			var copied = false;
			try {
				if (navigator.clipboard && navigator.clipboard.writeText) {
					try {
						await navigator.clipboard.writeText(url);
						copied = true;
					} catch (error) {
						copied = fallbackCopy(url);
					}
				} else {
					copied = fallbackCopy(url);
				}
			} catch (error) {
				return;
			}
			if (copied) {
				window.clearTimeout(timer);
				button.textContent = button.dataset.emianoSeoCopied;
				timer = window.setTimeout(function () {
					button.textContent = label;
				}, 3000);
			}
		});
	});
})();
