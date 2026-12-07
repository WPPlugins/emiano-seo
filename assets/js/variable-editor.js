/* global emianoSeoVariables */
(function () {
	'use strict';

	if ( typeof emianoSeoVariables === 'undefined' ) {
		return;
	}
	const variables = Object.assign( {}, emianoSeoVariables );
	variables['%tagline%'] = variables['%catchphrase%'];
	const keys = Object.keys( variables );
	let dragged = null;

	document.querySelectorAll( '.emiano-seo-variable-input' ).forEach( function ( input, index ) {
		const editor = document.createElement( 'div' );
		const list = document.createElement( 'div' );
		const label = input.labels[0];
		let composing = false;
		let matches = [];
		let active = 0;
		let query = null;
		const history = [ { value: input.value, offset: 0 } ];
		let historyIndex = 0;
		let typingTime = 0;
		let pendingType = null;

		function remember( type ) {
			const offset = caretOffset();
			if ( history[historyIndex].value === input.value ) { return; }
			const tokens = function ( value ) {
				return ( value.match( /%[a-z_]+%/gi ) || [] ).filter( function ( key ) { return keys.includes( key ); } ).join( '|' );
			};
			if ( tokens( history[historyIndex].value ) !== tokens( input.value ) ) { type = 'chip'; }
			const now = Date.now();
			const merge = type === 'insertText' && typingTime && now - typingTime <= 500 && historyIndex === history.length - 1;
			history.splice( historyIndex + 1 );
			if ( merge ) {
				history[historyIndex] = { value: input.value, offset: offset };
			} else {
				history.push( { value: input.value, offset: offset } );
				if ( history.length > 100 ) { history.shift(); }
				historyIndex = history.length - 1;
			}
			typingTime = type === 'insertText' ? now : 0;
		}

		function checkpoint() {
			history[historyIndex].offset = caretOffset();
		}

		function restore( direction ) {
			if ( composing ) { return; }
			const next = historyIndex + direction;
			close();
			typingTime = 0;
			if ( next < 0 || next >= history.length ) { return; }
			historyIndex = next;
			const state = history[historyIndex];
			sync( state.value );
			render( state.value, state.offset );
		}
		editor.className = 'large-text emiano-seo-variable-editor';
		editor.contentEditable = 'true';
		editor.id = input.id + '-editor';
		editor.setAttribute( 'role', 'textbox' );
		editor.setAttribute( 'aria-label', label ? label.textContent : '' );
		if ( input.hasAttribute( 'aria-describedby' ) ) {
			editor.setAttribute( 'aria-describedby', input.getAttribute( 'aria-describedby' ) );
		}
		editor.setAttribute( 'aria-autocomplete', 'list' );
		editor.setAttribute( 'aria-multiline', 'false' );
		list.className = 'emiano-seo-variable-list';
		list.id = 'emiano-seo-variable-list-' + index;
		list.setAttribute( 'role', 'listbox' );
		list.setAttribute( 'aria-label', editor.getAttribute( 'aria-label' ) );
		list.hidden = true;
		editor.setAttribute( 'aria-controls', list.id );

		function valueOf( node ) {
			if ( node.nodeType === Node.TEXT_NODE ) {
				return node.data;
			}
			if ( node.dataset && node.dataset.variable ) {
				return node.dataset.variable;
			}
			if ( node.nodeName === 'BR' ) {
				return '';
			}
			return Array.from( node.childNodes ).map( valueOf ).join( '' );
		}

		function caretOffset() {
			const selection = window.getSelection();
			if ( ! selection.rangeCount || ! editor.contains( selection.anchorNode ) ) {
				return null;
			}
			const range = selection.getRangeAt( 0 ).cloneRange();
			range.selectNodeContents( editor );
			range.setEnd( selection.anchorNode, selection.anchorOffset );
			return valueOf( range.cloneContents() ).length;
		}

		function placeCaret( offset ) {
			const range = document.createRange();
			let remaining = offset;
			for ( const node of editor.childNodes ) {
				const length = valueOf( node ).length;
				if ( remaining <= length ) {
					if ( node.nodeType === Node.TEXT_NODE ) {
						range.setStart( node, remaining );
					} else if ( remaining === 0 ) {
						range.setStartBefore( node );
					} else {
						range.setStartAfter( node );
					}
					range.collapse( true );
					window.getSelection().removeAllRanges();
					window.getSelection().addRange( range );
					return;
				}
				remaining -= length;
			}
			range.selectNodeContents( editor );
			range.collapse( false );
			window.getSelection().removeAllRanges();
			window.getSelection().addRange( range );
		}

		function render( value, offset ) {
			const fragment = document.createDocumentFragment();
			let start = 0;
			const pattern = /%[a-z_]+%/gi;
			let match;
			while ( ( match = pattern.exec( value ) ) !== null ) {
				if ( ! keys.includes( match[0] ) ) {
					continue;
				}
				fragment.appendChild( document.createTextNode( value.slice( start, match.index ) ) );
				const chip = document.createElement( 'span' );
				chip.className = 'emiano-seo-variable-chip';
				chip.contentEditable = 'false';
				chip.draggable = true;
				chip.dataset.variable = match[0];
				chip.title = match[0];
				chip.textContent = variables[match[0]];
				fragment.appendChild( chip );
				start = match.index + match[0].length;
			}
			fragment.appendChild( document.createTextNode( value.slice( start ) ) );
			editor.replaceChildren( fragment );
			if ( offset !== null ) {
				placeCaret( offset );
			}
		}

		function close() {
			list.hidden = true;
			query = null;
			editor.removeAttribute( 'aria-activedescendant' );
		}

		function position() {
			if ( list.hidden ) {
				return;
			}
			const selection = window.getSelection();
			const range = selection.getRangeAt( 0 ).cloneRange();
			range.collapse( false );
			let rect = range.getClientRects()[0];
			if ( ! rect || ! rect.height ) {
				rect = editor.getBoundingClientRect();
			}
			const width = Math.min( 440, window.innerWidth - 16 );
			list.style.width = width + 'px';
			list.style.left = Math.max( 8, Math.min( rect.left, window.innerWidth - width - 8 ) ) + 'px';
			const height = Math.min( list.scrollHeight, 260 );
			list.style.top = ( rect.bottom + height > window.innerHeight && rect.top > height ? rect.top - height : rect.bottom ) + 'px';
		}

		function highlight() {
			Array.from( list.children ).forEach( function ( option, i ) {
				option.setAttribute( 'aria-selected', i === active ? 'true' : 'false' );
			} );
			editor.setAttribute( 'aria-activedescendant', list.children[active].id );
			list.children[active].scrollIntoView( { block: 'nearest' } );
		}

		function suggest() {
			const offset = caretOffset();
			const selection = window.getSelection();
			if ( offset === null || ! selection.isCollapsed ) {
				close();
				return;
			}
			// Only plain text immediately before the caret can start a query.
			const node = selection.anchorNode;
			const before = node.nodeType === Node.TEXT_NODE ? node.data.slice( 0, selection.anchorOffset ) : '';
			const match = /%([^%\s]*)$/.exec( before );
			if ( ! match ) {
				close();
				return;
			}
			matches = Object.keys( emianoSeoVariables ).filter( function ( key ) {
				return key.slice( 1, -1 ).toLowerCase().includes( match[1].toLowerCase() );
			} );
			if ( ! matches.length ) {
				close();
				return;
			}
			query = { start: offset - match[0].length, end: offset };
			active = 0;
			list.replaceChildren();
			matches.forEach( function ( key, i ) {
				const option = document.createElement( 'div' );
				option.id = list.id + '-' + i;
				option.setAttribute( 'role', 'option' );
				const code = document.createElement( 'code' );
				code.textContent = key;
				const description = document.createElement( 'span' );
				description.textContent = variables[key];
				option.append( code, description );
				option.addEventListener( 'mousedown', function ( event ) {
					event.preventDefault();
					active = i;
					choose();
				} );
				list.appendChild( option );
			} );
			list.hidden = false;
			position();
			highlight();
		}

		function sync( value ) {
			input.value = value.replace( /\u00a0/g, ' ' ).replace( /[\r\n]/g, ' ' );
			input.dispatchEvent( new Event( 'input', { bubbles: true } ) );
		}

		function choose() {
			if ( ! query ) {
				return;
			}
			checkpoint();
			const value = valueOf( editor );
			const key = matches[active];
			const offset = query.start + key.length;
			sync( value.slice( 0, query.start ) + key + value.slice( query.end ) );
			render( input.value, offset );
			remember( 'chip' );
			close();
		}

		function update( type ) {
			if ( composing ) {
				return;
			}
			const offset = caretOffset();
			sync( valueOf( editor ) );
			render( input.value, offset );
			remember( typeof type === 'string' ? type : pendingType );
			pendingType = null;
			suggest();
		}

		render( input.value, null );
		input.after( editor );
		input.hidden = true;
		document.body.appendChild( list );
		if ( label ) {
			label.htmlFor = editor.id;
			label.addEventListener( 'click', function () { editor.focus(); } );
		}
		editor.addEventListener( 'input', update );
		editor.addEventListener( 'compositionstart', function () { checkpoint(); typingTime = 0; composing = true; close(); } );
		editor.addEventListener( 'compositionend', function () { composing = false; update( 'composition' ); } );
		editor.addEventListener( 'keydown', function ( event ) {
			if ( composing || event.isComposing || event.keyCode === 229 ) {
				return;
			}
			if ( ( event.ctrlKey || event.metaKey ) && ! event.altKey ) {
				const key = event.key.toLowerCase();
				if ( key === 'z' || key === 'y' ) {
					event.preventDefault();
					restore( key === 'y' || event.shiftKey ? 1 : -1 );
					return;
				}
			}
			checkpoint();
			if ( event.key.startsWith( 'Arrow' ) || event.key === 'Home' || event.key === 'End' ) { typingTime = 0; }
			if ( ! event.shiftKey && ! event.ctrlKey && ! event.metaKey && ( event.key === 'ArrowLeft' || event.key === 'ArrowRight' ) ) {
				const selection = window.getSelection();
				if ( selection.rangeCount && selection.isCollapsed ) {
					const backwards = event.key === 'ArrowLeft';
					const anchor = selection.anchorNode;
					const offset = selection.anchorOffset;
					let node = anchor === editor ? editor.childNodes[backwards ? offset - 1 : offset] :
						anchor.nodeType === Node.TEXT_NODE && anchor.parentNode === editor && ( backwards ? offset === 0 : offset === anchor.data.length ) ?
							( backwards ? anchor.previousSibling : anchor.nextSibling ) : null;
					while ( node && node.nodeType === Node.TEXT_NODE && ! node.data.length ) { node = backwards ? node.previousSibling : node.nextSibling; }
					if ( node && node.dataset && node.dataset.variable ) {
						event.preventDefault();
						const range = document.createRange();
						if ( backwards ) { range.setStartBefore( node ); } else { range.setStartAfter( node ); }
						range.collapse( true );
						selection.removeAllRanges();
						selection.addRange( range );
						return;
					}
				}
			}
			if ( event.key === 'Backspace' || event.key === 'Delete' ) {
				const selection = window.getSelection();
				if ( selection.rangeCount && selection.isCollapsed && editor.contains( selection.anchorNode ) ) {
					const backwards = event.key === 'Backspace';
					const anchor = selection.anchorNode;
					const offset = selection.anchorOffset;
					let node = null;
					if ( anchor === editor ) {
						node = editor.childNodes[backwards ? offset - 1 : offset];
					} else if ( anchor.nodeType === Node.TEXT_NODE && anchor.parentNode === editor &&
						( backwards ? offset === 0 : offset === anchor.data.length ) ) {
						node = backwards ? anchor.previousSibling : anchor.nextSibling;
					}
					while ( node && node.nodeType === Node.TEXT_NODE && node.data.length === 0 ) {
						node = backwards ? node.previousSibling : node.nextSibling;
					}
					if ( node && node.nodeType === Node.ELEMENT_NODE && node.classList.contains( 'emiano-seo-variable-chip' ) ) {
						event.preventDefault();
						const range = document.createRange();
						range.setStartBefore( node );
						range.collapse( true );
						node.remove();
						selection.removeAllRanges();
						selection.addRange( range );
						update( 'chip' );
						return;
					}
				}
			}
			if ( event.key === 'Enter' ) {
				event.preventDefault();
				if ( ! list.hidden ) { choose(); }
			} else if ( ! list.hidden && event.key === 'Tab' ) {
				event.preventDefault();
				choose();
			} else if ( ! list.hidden && ( event.key === 'ArrowDown' || event.key === 'ArrowUp' ) ) {
				event.preventDefault();
				active = ( active + ( event.key === 'ArrowDown' ? 1 : -1 ) + matches.length ) % matches.length;
				highlight();
			} else if ( event.key === 'Escape' ) {
				event.preventDefault();
				close();
			}
		} );
		editor.addEventListener( 'beforeinput', function ( event ) {
			if ( event.inputType === 'historyUndo' || event.inputType === 'historyRedo' ) {
				event.preventDefault();
				restore( event.inputType === 'historyUndo' ? -1 : 1 );
				return;
			}
			if ( ! composing ) {
				checkpoint();
				pendingType = window.getSelection().isCollapsed ? event.inputType : 'selection';
			}
			if ( ! composing && ( event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak' ) ) {
				event.preventDefault();
			}
		} );
		editor.addEventListener( 'paste', function ( event ) {
			event.preventDefault();
			if ( composing ) { return; }
			checkpoint();
			const selection = window.getSelection();
			if ( ! selection.rangeCount ) { return; }
			const range = selection.getRangeAt( 0 );
			const text = document.createTextNode( event.clipboardData.getData( 'text/plain' ).replace( /\r\n|[\r\n]/g, ' ' ) );
			range.deleteContents();
			range.insertNode( text );
			range.setStartAfter( text );
			range.collapse( true );
			selection.removeAllRanges();
			selection.addRange( range );
			update( 'paste' );
		} );
		function selectChip( event ) {
			const chip = event.target.closest( '.emiano-seo-variable-chip' );
			if ( ! chip || ! editor.contains( chip ) || composing ) { return; }
			event.preventDefault();
			editor.focus();
			const range = document.createRange();
			range.selectNode( chip );
			const selection = window.getSelection();
			selection.removeAllRanges();
			selection.addRange( range );
			chip.classList.add( 'is-selected' );
			typingTime = 0;
			close();
		}
		editor.addEventListener( 'click', selectChip );
		editor.addEventListener( 'dblclick', selectChip );

		function dropRange( event ) {
			let range;
			if ( document.caretRangeFromPoint ) {
				range = document.caretRangeFromPoint( event.clientX, event.clientY );
			} else if ( document.caretPositionFromPoint ) {
				const position = document.caretPositionFromPoint( event.clientX, event.clientY );
				if ( position ) {
					range = document.createRange();
					range.setStart( position.offsetNode, position.offset );
					range.collapse( true );
				}
			}
			if ( ! range || ! editor.contains( range.startContainer ) ) { return null; }
			const element = range.startContainer.nodeType === Node.TEXT_NODE ? range.startContainer.parentElement : range.startContainer;
			const chip = element.closest( '.emiano-seo-variable-chip' );
			if ( chip ) {
				const rect = chip.getBoundingClientRect();
				if ( event.clientX < rect.left + rect.width / 2 ) { range.setStartBefore( chip ); }
				else { range.setStartAfter( chip ); }
			}
			range.collapse( true );
			return range;
		}
		editor.addEventListener( 'dragstart', function ( event ) {
			close();
			const chip = event.target.closest( '.emiano-seo-variable-chip' );
			if ( composing || ! chip ) { event.preventDefault(); return; }
			checkpoint();
			dragged = { editor: editor, chip: chip };
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData( 'text/plain', chip.dataset.variable );
		} );
		editor.addEventListener( 'dragend', function () { dragged = null; } );
		editor.addEventListener( 'dragover', function ( event ) {
			event.preventDefault();
			close();
			event.dataTransfer.dropEffect = ! composing && ( ! dragged || dragged.editor === editor ) && dropRange( event ) ? ( dragged ? 'move' : 'copy' ) : 'none';
		} );
		editor.addEventListener( 'drop', function ( event ) {
			event.preventDefault();
			close();
			if ( composing || ( dragged && dragged.editor !== editor ) ) { return; }
			const range = dropRange( event );
			if ( ! range ) { return; }
			const prefix = document.createRange();
			prefix.selectNodeContents( editor );
			prefix.setEnd( range.startContainer, range.startOffset );
			let offset = valueOf( prefix.cloneContents() ).length;
			let value = valueOf( editor );
			let text;
			if ( dragged ) {
				const chip = dragged.chip;
				prefix.setEndBefore( chip );
				const start = valueOf( prefix.cloneContents() ).length;
				text = chip.dataset.variable;
				if ( offset >= start && offset <= start + text.length ) { return; }
				value = value.slice( 0, start ) + value.slice( start + text.length );
				if ( offset > start ) { offset -= text.length; }
			} else {
				text = event.dataTransfer.getData( 'text/plain' ).replace( /\r\n|[\r\n]/g, ' ' );
				if ( ! text ) { return; }
			}
			checkpoint();
			sync( value.slice( 0, offset ) + text + value.slice( offset ) );
			editor.focus();
			render( input.value, offset + text.length );
			remember( 'drop' );
			dragged = null;
		} );
		editor.addEventListener( 'blur', close );
		document.addEventListener( 'mousedown', function ( event ) {
			if ( ! editor.contains( event.target ) && ! list.contains( event.target ) ) { close(); }
		} );
		document.addEventListener( 'selectionchange', function () {
			if ( composing || document.activeElement !== editor ) { return; }
			const selection = window.getSelection();
			if ( selection.isCollapsed && selection.anchorNode && editor.contains( selection.anchorNode ) ) {
				const element = selection.anchorNode.nodeType === Node.TEXT_NODE ? selection.anchorNode.parentElement : selection.anchorNode;
				const chip = element.closest( '.emiano-seo-variable-chip' );
				if ( chip ) {
					const range = document.createRange();
					range.setStartAfter( chip );
					range.collapse( true );
					selection.removeAllRanges();
					selection.addRange( range );
				}
			}
			editor.querySelectorAll( '.emiano-seo-variable-chip' ).forEach( function ( chip ) {
				chip.classList.toggle( 'is-selected', ! selection.isCollapsed && selection.containsNode( chip, true ) );
			} );
			if ( ! list.hidden ) {
				if ( ! selection.isCollapsed || caretOffset() !== query.end ) {
					close();
				} else {
					position();
				}
			}
		} );
		window.addEventListener( 'resize', position );
		window.addEventListener( 'scroll', position, true );
		const details = editor.closest( 'details' );
		if ( details ) {
			details.addEventListener( 'toggle', close );
		}
	} );
}());
