<?php

/**
 * Block: Library Layout Inserter
 *
 * Doesn't do anything on frontend - adds block layout based on selection in backend
 */

// Register Block
add_action( 'init', function() {
	register_block_type( __DIR__ );
} );
