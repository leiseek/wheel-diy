<?php
/**
 * Plugin Name: Refitial Wheel Preview
 * Description: Matches steering wheel previews by SKU or featured image and supports grip previews on approved photos.
 * Version: 1.2.0
 */

defined( 'ABSPATH' ) || exit;

function refitial_preview_models() {
	return array(
		'REF-OHC-03001' => 'BMW E46',
		'REF-OHC-20502' => 'Mercedes W205',
		'REF-OHC-07003' => 'VW Golf GTI MK7',
		'REF-OHC-12004' => 'Audi A5 / RS5',
		'REF-OHC-81006' => 'Ford Focus ST / RS',
		'REF-OHC-90007' => 'BMW E90',
		'REF-OHC-05008' => 'Mazda MX-5 Miata',
		'REF-T9-03001'  => 'Tesla Model Y',
	);
}

function refitial_preview_photo_url( $image_id ) {
	if ( $image_id <= 0 ) {
		return '';
	}
	$url = wp_get_attachment_image_url( $image_id, 'large' );
	return $url ? $url : (string) wp_get_attachment_image_url( $image_id, 'full' );
}

// Never carry an approval for one photo across to another featured image.
function refitial_preview_selection( $product ) {
	$key = strtoupper( trim( (string) $product->get_meta( 'refitial_preview_model', true ) ) );
	if ( 0 === strpos( $key, 'PHOTO:' ) ) {
		$id = (int) $product->get_image_id();
		return $id > 0 && 'PHOTO:' . $id === $key ? 'PHOTO' : '';
	}
	return 'PHOTO' === $key ? '' : $key;
}

function refitial_preview_enqueue_runtime() {
	$url = plugin_dir_url( __FILE__ );
	wp_enqueue_script( 'refitial-preview-runtime', $url . 'assets/runtime.js', array(), filemtime( __DIR__ . '/assets/runtime.js' ), true );
}

add_action( 'woocommerce_product_options_general_product_data', static function () {
	global $product_object;
	if ( ! $product_object || ! function_exists( 'woocommerce_wp_select' ) ) {
		return;
	}

	$options = array(
		''      => 'Auto (SKU or product image)',
		'PHOTO' => 'Use featured photo (grips only)',
		'OFF'   => 'Use original preview',
	);
	foreach ( refitial_preview_models() as $key => $name ) {
		$options[ $key ] = $name . ' (' . $key . ')';
	}
	$value = refitial_preview_selection( $product_object );
	wp_nonce_field( 'refitial_preview_edit', '_refitial_preview_nonce', false );
	woocommerce_wp_select( array(
		'id'          => 'refitial_preview_model',
		'label'       => 'Wheel preview',
		'value'       => $value,
		'options'     => $options,
		'desc_tip'    => true,
		'description' => 'Auto checks known SKUs and images. For a new wheel, review the grip fit on the featured photo before saving.',
	) );

	$id   = (int) $product_object->get_image_id();
	$base = plugin_dir_url( __FILE__ );
	printf(
		'<div id="rfp-photo-fit" data-current-id="%d" data-current-url="%s" data-base-url="%s" data-approved-id="%s"></div>',
		$id,
		esc_url( refitial_preview_photo_url( $id ) ),
		esc_url( $base . 'assets/' ),
		'PHOTO' === $value ? (string) $id : ''
	);
	if ( is_readable( __DIR__ . '/assets/runtime.js' ) && is_readable( __DIR__ . '/photo-admin.js' ) ) {
		refitial_preview_enqueue_runtime();
		wp_enqueue_script( 'refitial-preview-admin', $base . 'photo-admin.js', array( 'refitial-preview-runtime' ), filemtime( __DIR__ . '/photo-admin.js' ), true );
	}
} );

add_action( 'woocommerce_admin_process_product_object', static function ( $product ) {
	if ( ! isset( $_POST['_refitial_preview_nonce'], $_POST['refitial_preview_model'] )
		|| ! is_string( $_POST['_refitial_preview_nonce'] ) || ! is_string( $_POST['refitial_preview_model'] )
		|| ! current_user_can( 'edit_post', $product->get_id() )
		|| ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_refitial_preview_nonce'] ) ), 'refitial_preview_edit' ) ) {
		return;
	}

	$key = strtoupper( trim( sanitize_text_field( wp_unslash( $_POST['refitial_preview_model'] ) ) ) );
	if ( '' === $key ) {
		$product->delete_meta_data( 'refitial_preview_model' );
	} elseif ( 'PHOTO' === $key ) {
		// The editor stamps the attachment ID only after a successful test render.
		// WordPress can save the featured image before or after this hook.
		$id = $_POST['refitial_photo_id'] ?? '';
		$thumbnail = $_POST['_thumbnail_id'] ?? (string) $product->get_image_id();
		if ( ! is_string( $id ) || ! preg_match( '/^[1-9][0-9]*$/D', $id )
			|| (string) (int) $id !== $id || $thumbnail !== $id
			|| ! refitial_preview_photo_url( (int) $id ) ) {
			return;
		}
		$product->update_meta_data( 'refitial_preview_model', 'PHOTO:' . $id );
	} elseif ( 'OFF' === $key || isset( refitial_preview_models()[ $key ] ) ) {
		$product->update_meta_data( 'refitial_preview_model', $key );
	}
} );

add_action( 'wp_enqueue_scripts', static function () {
	if ( ! function_exists( 'is_product' ) || ! is_product() || ! function_exists( 'wc_get_product' ) ) {
		return;
	}

	$product = wc_get_product( get_queried_object_id() );
	if ( ! $product || ! is_readable( __DIR__ . '/assets/runtime.js' ) ) {
		return;
	}

	// The translated listings share SKUs, but have different post IDs.
	$product_sku = strtoupper( trim( (string) $product->get_sku() ) );
	$models      = refitial_preview_models();
	$override    = refitial_preview_selection( $product );
	$sku         = $override;
	if ( '' === $override ) {
		$sku = isset( $models[ $product_sku ] ) ? $product_sku : 'AUTO';
	} elseif ( 'PHOTO' !== $override && ! isset( $models[ $override ] ) ) {
		return;
	}

	$url      = plugin_dir_url( __FILE__ );
	$settings = array( 'sku' => $sku, 'productSku' => $product_sku, 'baseUrl' => $url . 'assets/' );
	if ( 'AUTO' === $sku || 'PHOTO' === $sku ) {
		$photo_url = refitial_preview_photo_url( (int) $product->get_image_id() );
		if ( '' === $photo_url ) {
			return;
		}
		$settings['photoUrl'] = $photo_url;
	}

	wp_enqueue_style( 'refitial-preview-host', $url . 'bind.css', array(), filemtime( __DIR__ . '/bind.css' ) );
	refitial_preview_enqueue_runtime();
	wp_enqueue_script( 'refitial-preview-host', $url . 'bind.js', array( 'refitial-preview-runtime' ), filemtime( __DIR__ . '/bind.js' ), true );
	wp_add_inline_script( 'refitial-preview-host', 'window.RefitialPreviewSettings = ' . wp_json_encode( $settings, JSON_HEX_TAG ) . ';', 'before' );
} );
