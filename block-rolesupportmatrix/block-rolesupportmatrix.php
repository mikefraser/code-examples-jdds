<?php

namespace Daysix;

/**
 * Block: Role Support Matrix
 * ------------------------------------------------------------------------------
 * 
 */

use Daysix\TwigTemplateController;

class BlockRoleSupportMatrix extends TwigTemplateController
{

	public function hooks()
	{
		// Create role / category field settings on options page
		add_filter('acf/load_field/name=eligible_roles', [$this, 'create_role_options']);
		add_filter('acf/load_field/name=service_category', [$this, 'create_category_options']);
		// Populate service select control in block editor
		add_filter('acf/load_field/name=select_service', [$this, 'create_service_options']);

		// run parent hooks
		parent::hooks();
	}

	// Create role options
	// based on guide here: https://www.advancedcustomfields.com/resources/dynamically-populate-a-select-fields-choices/
	static public function create_role_options($field)
	{
		// Reset choices
		$field['choices'] = [];

		// check for transient list of roles, otherwise create it
		if (false === ($transient_role_list = get_transient('transient_role_list')) || wp_get_environment_type() !== 'production') {
			$transient_role_list = [];
			$roles = get_field('roles', 'option', false);
			if ($roles) {
				$roles = explode("\n", $roles);
				$roles = array_map('trim', $roles);
				if (is_array($roles)) foreach ($roles as $role) $transient_role_list[$role] = $role;
			}
			set_transient('transient_role_list', $transient_role_list, 60 * 5);
		}
		$field['choices'] = $transient_role_list;

		// Return the field
		return $field;
	}

	// Create category options
	static public function create_category_options($field)
	{
		// Reset choices
		$field['choices'] = [];

		// check for transient list of categories, otherwise create it
		if (false === ($transient_category_list = get_transient('transient_category_list')) || wp_get_environment_type() !== 'production') {
			$transient_category_list = [];
			$categories = get_field('rs_service_categories', 'option', false);
			if ($categories) {
				$categories = explode("\n", $categories);
				$categories = array_map('trim', $categories);
				if (is_array($categories)) foreach ($categories as $category) $transient_category_list[$category] = $category;
			}
			set_transient('transient_category_list', $transient_category_list, 60 * 5);
		}

		$field['choices'] = $transient_category_list;

		// Return the field
		return $field;
	}

	// Create service options
	public function create_service_options($field)
	{
		// Reset choices
		$field['choices'] = [];

		// check for transient list of services, otherwise create it
		if (false === ($transient_service_list = get_transient('transient_service_list')) || wp_get_environment_type() !== 'production') {
			$transient_service_list = [];
			$services = get_field('rs_services', 'option');
			if ($services && is_array($services)) foreach ($services as $service) $transient_service_list[$service['admin_label']] = $service['admin_label'];
			set_transient('transient_service_list', $transient_service_list, 60 * 5);
		}

		$field['choices'] = $transient_service_list;

		// Return the field
		return $field;
	}

	static public function controller($data)
	{
		$props = isset($data['props']) ? $data['props'] : [];

		// Classname
		$props['className'] = isset($data['block']['className']) ? $data['block']['className'] : '';

		// Determine display type
		$props['type'] = isset($data['fields']['display_type']) ? $data['fields']['display_type'] : 'matrix';

		// Create required datasets, depending on block configuration
		switch ($props['type']) {
			case 'matrix':

				// As this dataset is relatively static, save it as a transient to avoid repeated DB calls on each block render
				if (false === ($transient_service_array = get_transient('transient_service_array')) || wp_get_environment_type() !== 'production') {

					// Get list of roles and categories to build out matrix. Create empty arrays to populate from roeach loop for comparison
					$roles = BlockRoleSupportMatrix::create_role_options(['choices' => []]);
					$roles = empty($roles['choices']) ? [] : $roles['choices'];
					// Reformat roles into array of arrays to allow for storing of associated service IDs for matrix display
					$roles = array_map(fn($role) => ['name' => $role, 'ids' => []], $roles);
					$categories = BlockRoleSupportMatrix::create_category_options(['choices' => []]);
					$categories = empty($categories['choices']) ? [] : $categories['choices'];
					// Reformat categories into array of arrays to allow for storing of active status for matrix display
					$categories = array_map(fn($category) => ['name' => $category, 'active' => false], $categories);

					// $transient_service_array = [];
					$services_array = get_field('rs_services', 'option');
					$services = [];

					if ($services_array && is_array($services_array)) foreach ($services_array as $service) {
						$name = $service['admin_label'];
						if (!$name) continue; // Skip if no admin label provided, as this is required for block editor dropdown and for generating service ID for matrix display

						$services[$name] = BlockRoleSupportMatrix::create_service_array($service);

						// Loop through roles associated with each service and add service ID to relevant role in $roles array for matrix display
						if (is_array($service['eligible_roles'])) foreach ($service['eligible_roles'] as $eligible_role) {
							$role_key = array_search($eligible_role, array_column($roles, 'name'));
							if ($role_key !== false && isset($services[$name]['id'])) {
								$roles[$eligible_role]['ids'][] = $services[$name]['id'];
							}
						}
						// Loop through categories and add active status for each service category to $categories array for matrix display
						if (isset($services[$name]['category'])) foreach ($categories as &$category) {
							if ($category['name'] === $services[$name]['category']) $category['active'] = true;
						}
					}

					// Clean up roles array to remove any roles that aren't associated with any services (i.e. don't have any service IDs associated with them)
					$roles = array_filter($roles, fn($role) => !empty($role['ids']));

					// Clean up categories array to remove any categories that aren't active (i.e. don't have any services associated with them)
					$categories = array_filter($categories, fn($category) => $category['active']);

					$transient_service_array = [
						'services' => $services,
						'roles' => $roles,
						'categories' => $categories
					];

					set_transient('transient_service_array', $transient_service_array, 60 * 5);
				}

				$props['matrix_data'] = $transient_service_array;

				$props['template'] = esc_attr(wp_json_encode(
					[
						[
							'core/heading',
							[
								'fontSize' => 'h4',
								'content' => 'Which services, support and funding is my role eligible for?',
								'textAlign' => 'center'
							]
						],
						[
							'core/paragraph',
							[
								'content' => 'Enter your role below and press search to view the services and support available.',
								'textAlign' => 'center'
							]
						]
					]
				));

				break;

			case 'service':
				// Service display is dynamic, so we won't save as transient. Instead we'll just pull through the relevant service details based on the selected service in block editor for display in template
				if (isset($data['fields']['select_service'])) {
					$services_array = get_field('rs_services', 'option');
					$service = false;
					if ($services_array && is_array($services_array)) foreach ($services_array as $service_item) {
						if ($service_item['admin_label'] === $data['fields']['select_service']) {
							$service = BlockRoleSupportMatrix::create_service_array($service_item);
							break;
						}
					}
					$props['service_data'] = $service;
				}

				break;
		}

		$data['props'] = $props;
		return $data;
	}

	/**
	 * Create service array for use in both matrix and service display types, based on service data input via options page
	 * This allows us to create a consistent dataset for use in block templates, regardless of block configuration
	 * 
	 * @param array $service - service data as input via options page
	 * @return array - formatted service data for use in block templates, including service title, URL, category, eligible roles and unique ID for use as HTML attribute for JS
	 */
	static public function create_service_array($service)
	{
		$url = false;
		$title = false;
		if ($service['type'] === 'internal' && isset($service['content_id'])) {
			$url = get_permalink($service['content_id']);
			$title = isset($service['alternate_title']) && !empty($service['alternate_title']) ? $service['alternate_title'] : get_the_title($service['content_id']);
		} elseif ($service['type'] === 'external' && isset($service['content_link'])) {
			$url = isset($service['content_link']['url']) ? $service['content_link']['url'] : false;
			$title = isset($service['content_link']['title']) ? $service['content_link']['title'] : false;
		}
		if (!$url || !$title) return [];

		$id = uniqid(sanitize_title($service['admin_label'])); // Create unique ID for use as HTML anchor, based on service name

		return [
			'title' => $title,
			'url' => $url,
			'category' => $service['service_category'],
			'roles' => $service['eligible_roles'],
			'id' => $id
		];
	}
}
$block_role_support_matrix = new BlockRoleSupportMatrix('block-rolesupportmatrix');
$block_role_support_matrix->hooks();
