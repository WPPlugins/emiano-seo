( function ( blocks, element, blockEditor, i18n ) {
	blocks.registerBlockType( 'emiano-seo/breadcrumbs', {
		title: i18n.__( 'EMIANO Breadcrumbs', 'emiano-seo' ),
		edit: function () {
			var settings = window.emiano_seo_breadcrumbs;
			var names = [ settings.home, i18n.__( 'Category', 'emiano-seo' ), i18n.__( 'Post title', 'emiano-seo' ) ];
			return element.createElement( 'div', blockEditor.useBlockProps(),
				element.createElement( 'nav', { className: 'emiano-seo-breadcrumbs', 'aria-label': i18n.__( 'Breadcrumbs', 'emiano-seo' ) },
					element.createElement( 'ol', null, names.map( function ( name, index ) {
						return element.createElement( 'li', { key: index },
							index > 0 ? element.createElement( 'span', { className: 'emiano-seo-breadcrumbs__sep', 'aria-hidden': true }, settings.separator ) : null,
							element.createElement( 'span', index === names.length - 1 ? { 'aria-current': 'page' } : null, name )
						);
					} ) )
				),
				element.createElement( 'p', { style: { fontSize: '12px', color: '#757575' } },
					i18n.__( 'Sample: on the site, the items match the page being viewed.', 'emiano-seo' )
				)
			);
		},
		save: function () {
			return null;
		}
	} );
}( window.wp.blocks, window.wp.element, window.wp.blockEditor, window.wp.i18n ) );
